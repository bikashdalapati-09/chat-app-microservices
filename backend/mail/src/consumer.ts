import amqp from "amqplib";
import { Resend } from "resend";
import dotenv from "dotenv";

dotenv.config();

const QUEUE_NAME = "send-otp";
const DLQ_NAME = "send-otp-dlq";
const INITIAL_RECONNECT_DELAY_MS = 2000;
const MAX_RECONNECT_DELAY_MS = 30000;
const HEARTBEAT_SECONDS = 30;
const CONNECT_TIMEOUT_MS = 10000;
const MAX_SEND_ATTEMPTS = 3;
const RETRY_DELAYS_MS = [2000, 5000];
const SENT_JOB_TTL_MS = 15 * 60 * 1000;
const MAX_SENT_JOB_CACHE = 2000;

interface OtpMailPayload {
  jobId?: string | undefined;
  to?: string | undefined;
  subject?: string | undefined;
  body?: string | undefined;
  createdAt?: number | undefined;
  expiresAt?: number | undefined;
}

class ResendSendError extends Error {
  readonly code: string;
  readonly statusCode: number | null;

  constructor(message: string, code: string, statusCode: number | null) {
    super(message);
    this.name = "ResendSendError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

const PERMANENT_RESEND_ERRORS = new Set([
  "validation_error",
  "missing_api_key",
  "restricted_api_key",
  "invalid_api_key",
  "invalid_from_address",
  "invalid_access",
  "invalid_parameter",
  "missing_required_field",
  "not_found",
  "method_not_allowed",
  "monthly_quota_exceeded",
  "daily_quota_exceeded",
]);

let activeConnection: amqp.ChannelModel | null = null;
let activeChannel: amqp.Channel | null = null;
let consumerTag: string | null = null;
let startPromise: Promise<void> | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectDelayMs = INITIAL_RECONNECT_DELAY_MS;
let isShuttingDown = false;
let resendConfigured = false;
let lastMailError: string | null = null;
let cachedResendClient: Resend | null = null;

const sentJobs = new Map<string, number>();

function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");
  if (!localPart || !domain) return "***";
  return `${localPart.slice(0, 2)}***@${domain}`;
}

function resolveRabbitMQUrl(): string {
  const rabbitmqUrl = process.env.RABBITMQ_URL?.trim();
  if (rabbitmqUrl) {
    return rabbitmqUrl;
  }

  const host = process.env.RABBITMQ_HOST?.trim();
  const username = process.env.RABBITMQ_USERNAME?.trim();
  const password = process.env.RABBITMQ_PASSWORD?.trim();
  const vhost = process.env.RABBITMQ_VHOST?.trim();

  if (host && username && password) {
    const encodedUser = encodeURIComponent(username);
    const encodedPass = encodeURIComponent(password);
    const encodedVhost = vhost ? `/${encodeURIComponent(vhost.replace(/^\//, ""))}` : "";
    return `amqps://${encodedUser}:${encodedPass}@${host}${encodedVhost}`;
  }

  throw new Error(
    "RABBITMQ_URL is missing (and fallback RABBITMQ_HOST/RABBITMQ_USERNAME/RABBITMQ_PASSWORD are incomplete)",
  );
}

function withHeartbeat(url: string): string {
  try {
    const parsed = new URL(url);
    if (!parsed.searchParams.has("heartbeat")) {
      parsed.searchParams.set("heartbeat", String(HEARTBEAT_SECONDS));
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

function describeRabbitMQTarget(url: string): string {
  try {
    const parsed = new URL(url);
    const vhost = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "/";
    const port = parsed.port || (parsed.protocol === "amqps:" ? "5671" : "5672");
    return `${parsed.protocol}//${parsed.hostname}:${port} (vhost: ${vhost})`;
  } catch {
    return "invalid-url";
  }
}

function getResendConfig(): { apiKey: string; from: string } {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM?.trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY environment variable is missing");
  }
  if (!from) {
    throw new Error("RESEND_FROM environment variable is missing");
  }

  return { apiKey, from };
}

function getOrCreateResendClient(): { client: Resend; from: string } {
  const { apiKey, from } = getResendConfig();
  if (!cachedResendClient) {
    cachedResendClient = new Resend(apiKey);
  }
  return { client: cachedResendClient, from };
}

function verifyResendConfigAtStartup(): void {
  try {
    const { from } = getOrCreateResendClient();
    resendConfigured = true;
    lastMailError = null;
    console.log(`[Mail] Resend HTTPS API provider initialized (from=${from})`);
  } catch (error) {
    resendConfigured = false;
    const message = error instanceof Error ? error.message : String(error);
    lastMailError = message;
    console.error(`[Mail] Resend configuration error: ${message}`);
  }
}

async function sendOtpEmail(
  to: string,
  subject: string,
  body: string,
  jobId?: string,
): Promise<string> {
  const { client, from } = getOrCreateResendClient();
  const { data, error } = await client.emails.send(
    {
      from,
      to,
      subject,
      text: body,
    },
    jobId ? { idempotencyKey: jobId } : undefined,
  );

  if (error) {
    throw new ResendSendError(error.message, error.name, error.statusCode);
  }

  if (!data?.id) {
    throw new ResendSendError(
      "Resend API returned no email id",
      "missing_email_id",
      null,
    );
  }

  resendConfigured = true;
  lastMailError = null;
  return `resendId=${data.id}`;
}

function isPermanentMailError(error: unknown): boolean {
  if (error instanceof ResendSendError) {
    if (PERMANENT_RESEND_ERRORS.has(error.code)) {
      return true;
    }
    if (
      error.statusCode !== null &&
      [400, 401, 403, 404, 422].includes(error.statusCode)
    ) {
      return true;
    }
    return false;
  }

  const err = error as { message?: string };
  if (err.message?.includes("environment variable is missing")) {
    return true;
  }
  return false;
}

function pruneSentJobs(now: number): void {
  for (const [id, timestamp] of sentJobs.entries()) {
    if (now - timestamp > SENT_JOB_TTL_MS) {
      sentJobs.delete(id);
    }
  }
  while (sentJobs.size >= MAX_SENT_JOB_CACHE) {
    const oldestKey = sentJobs.keys().next().value;
    if (!oldestKey) break;
    sentJobs.delete(oldestKey);
  }
}

function isJobAlreadySent(jobId: string): boolean {
  const now = Date.now();
  const sentAt = sentJobs.get(jobId);
  if (sentAt === undefined) return false;
  if (now - sentAt > SENT_JOB_TTL_MS) {
    sentJobs.delete(jobId);
    return false;
  }
  return true;
}

function markJobSent(jobId: string): void {
  const now = Date.now();
  pruneSentJobs(now);
  sentJobs.set(jobId, now);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function safeAck(channel: amqp.Channel, msg: amqp.ConsumeMessage): void {
  if (activeChannel !== channel) {
    console.warn("[Mail] Channel changed before ack; broker will handle redelivery if unacked");
    return;
  }
  try {
    channel.ack(msg);
  } catch (err) {
    console.error("[Mail] Failed to ack message:", err);
  }
}

function safeNackDiscard(channel: amqp.Channel, msg: amqp.ConsumeMessage): void {
  if (activeChannel !== channel) return;
  try {
    channel.nack(msg, false, false);
  } catch (err) {
    console.error("[Mail] Failed to nack message:", err);
  }
}

async function cleanupConnection(): Promise<void> {
  const ch = activeChannel;
  const conn = activeConnection;
  activeChannel = null;
  activeConnection = null;
  consumerTag = null;

  if (ch) {
    try {
      await ch.close();
    } catch {
      // ignore close errors on stale channel
    }
  }
  if (conn) {
    try {
      await conn.close();
    } catch {
      // ignore close errors on stale connection
    }
  }
}

function scheduleConsumerReconnect(): void {
  if (isShuttingDown || reconnectTimer) return;
  const delay = reconnectDelayMs;
  reconnectDelayMs = Math.min(reconnectDelayMs * 2, MAX_RECONNECT_DELAY_MS);
  console.warn(`[Mail] Scheduling RabbitMQ consumer reconnect in ${delay}ms...`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    void startOptConsumer();
  }, delay);
}

async function publishToDeadLetterQueue(
  channel: amqp.Channel,
  record: Record<string, unknown>,
): Promise<void> {
  try {
    await channel.assertQueue(DLQ_NAME, { durable: true });
    channel.sendToQueue(DLQ_NAME, Buffer.from(JSON.stringify(record)), {
      persistent: true,
      contentType: "application/json",
    });
  } catch (dlqError) {
    console.error(`[Mail] Failed to write redacted record to ${DLQ_NAME}:`, dlqError);
  }
}

export function getMailServiceStatus() {
  return {
    rabbitmqConnected: Boolean(activeConnection && activeChannel),
    consumerActive: Boolean(activeChannel && consumerTag),
    queueName: QUEUE_NAME,
    provider: "resend",
    providerConfigured: resendConfigured,
    lastMailError,
  };
}

export async function stopOptConsumer(): Promise<void> {
  isShuttingDown = true;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  await cleanupConnection();
  cachedResendClient = null;
}

export const startOptConsumer = async (): Promise<void> => {
  if (isShuttingDown) return;
  if (activeConnection && activeChannel && consumerTag) return;
  if (startPromise) return startPromise;

  startPromise = (async () => {
    try {
      const rabbitmqUrl = withHeartbeat(resolveRabbitMQUrl());
      const target = describeRabbitMQTarget(rabbitmqUrl);
      await cleanupConnection();

      console.log(`[Mail] Connecting RabbitMQ consumer to ${target}...`);
      const connection = await amqp.connect(rabbitmqUrl, {
        timeout: CONNECT_TIMEOUT_MS,
      });
      activeConnection = connection;

      connection.on("error", (err) => {
        console.error("[Mail] RabbitMQ connection error:", err);
      });

      connection.on("close", () => {
        console.warn("[Mail] RabbitMQ connection closed");
        if (activeConnection === connection) {
          activeConnection = null;
          activeChannel = null;
          consumerTag = null;
          scheduleConsumerReconnect();
        }
      });

      const channel = await connection.createChannel();
      activeChannel = channel;

      channel.on("error", (err) => {
        console.error("[Mail] RabbitMQ channel error:", err);
      });

      channel.on("close", () => {
        console.warn("[Mail] RabbitMQ channel closed");
        if (activeChannel === channel) {
          activeChannel = null;
          consumerTag = null;
          void cleanupConnection().finally(() => scheduleConsumerReconnect());
        }
      });

      await channel.assertQueue(QUEUE_NAME, { durable: true });
      await channel.prefetch(1);

      verifyResendConfigAtStartup();

      const consumeResult = await channel.consume(QUEUE_NAME, async (msg) => {
        if (!msg) {
          console.warn("[Mail] RabbitMQ consumer was cancelled by broker; reconnecting...");
          if (activeChannel === channel) {
            consumerTag = null;
            void cleanupConnection().finally(() => scheduleConsumerReconnect());
          }
          return;
        }

        let payload: OtpMailPayload;
        try {
          payload = JSON.parse(msg.content.toString()) as OtpMailPayload;
        } catch (parseError) {
          console.error("[Mail] Malformed OTP queue message, discarding:", parseError);
          safeNackDiscard(channel, msg);
          return;
        }

        const { jobId, to, subject, body, createdAt, expiresAt } = payload;
        if (!to || !subject || !body) {
          console.error("[Mail] Incomplete OTP queue payload, discarding (missing required fields)");
          safeNackDiscard(channel, msg);
          return;
        }

        const maskedTo = maskEmail(to);
        const traceId = jobId ?? `delivery-${msg.fields.deliveryTag}`;
        console.log(
          `[Mail] Email job received (jobId=${traceId}, to=${maskedTo}, redelivered=${msg.fields.redelivered})`,
        );

        if (typeof expiresAt === "number" && Date.now() > expiresAt) {
          const expiredAgoSeconds = Math.round((Date.now() - expiresAt) / 1000);
          console.warn(
            `[Mail] Skipping expired OTP job (jobId=${traceId}, to=${maskedTo}, expiredAgo=${expiredAgoSeconds}s)`,
          );
          safeAck(channel, msg);
          return;
        }

        if (jobId && isJobAlreadySent(jobId)) {
          console.warn(
            `[Mail] Duplicate OTP job detected (jobId=${jobId}, to=${maskedTo}); skipping send and acking`,
          );
          safeAck(channel, msg);
          return;
        }

        let lastError: unknown = null;
        for (let attempt = 1; attempt <= MAX_SEND_ATTEMPTS; attempt++) {
          if (typeof expiresAt === "number" && Date.now() > expiresAt) {
            console.warn(
              `[Mail] OTP expired before attempt ${attempt} (jobId=${traceId}, to=${maskedTo}); aborting send`,
            );
            safeAck(channel, msg);
            return;
          }

          try {
            console.log(
              `[Mail] Email sending started (jobId=${traceId}, to=${maskedTo}, attempt=${attempt}/${MAX_SEND_ATTEMPTS}, provider=resend)`,
            );
            const deliveryInfo = await sendOtpEmail(to, subject, body, jobId);
            if (jobId) {
              markJobSent(jobId);
            }
            console.log(
              `[Mail] Email sent successfully (jobId=${traceId}, to=${maskedTo}, ${deliveryInfo})`,
            );
            safeAck(channel, msg);
            return;
          } catch (error) {
            lastError = error;
            const err = error as {
              code?: string;
              statusCode?: number | null;
              message?: string;
            };
            lastMailError = err.message ?? "Unknown mail send error";
            console.error(
              `[Mail] Resend send error (jobId=${traceId}, to=${maskedTo}, attempt=${attempt}/${MAX_SEND_ATTEMPTS}, code=${err.code ?? "none"}, statusCode=${err.statusCode ?? "none"}): ${err.message ?? error}`,
            );

            if (isPermanentMailError(error)) {
              console.error(
                `[Mail] Permanent mail error encountered for jobId=${traceId}; stopping retries`,
              );
              break;
            }

            const retryDelay = RETRY_DELAYS_MS[attempt - 1];
            if (attempt < MAX_SEND_ATTEMPTS && retryDelay) {
              await sleep(retryDelay);
            }
          }
        }

        const finalErr = lastError as { code?: string; statusCode?: number | null; message?: string } | null;
        await publishToDeadLetterQueue(channel, {
          jobId: traceId,
          to: maskedTo,
          subject,
          createdAt: createdAt ?? null,
          expiresAt: expiresAt ?? null,
          failedAt: Date.now(),
          attempts: MAX_SEND_ATTEMPTS,
          errorCode: finalErr?.code ?? null,
          statusCode: finalErr?.statusCode ?? null,
          errorMessage: finalErr?.message ?? "Failed to send OTP email",
        });

        console.error(
          `[Mail] Exhausted retries for jobId=${traceId} (to=${maskedTo}); recorded redacted failure in ${DLQ_NAME} and acked message`,
        );
        safeAck(channel, msg);
      });

      consumerTag = consumeResult.consumerTag;
      reconnectDelayMs = INITIAL_RECONNECT_DELAY_MS;
      console.log(
        `[Mail] RabbitMQ consumer started and listening on queue "${QUEUE_NAME}" (${target}, consumerTag=${consumerTag})`,
      );
    } catch (error) {
      console.error("[Mail] Failed to start RabbitMQ consumer:", error);
      await cleanupConnection();
      scheduleConsumerReconnect();
    } finally {
      startPromise = null;
    }
  })();

  return startPromise;
};
