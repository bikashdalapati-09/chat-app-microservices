import amqp from "amqplib";

const INITIAL_RECONNECT_DELAY_MS = 2000;
const MAX_RECONNECT_DELAY_MS = 30000;
const HEARTBEAT_SECONDS = 30;
const CONNECT_TIMEOUT_MS = 10000;

let connection: amqp.ChannelModel | null = null;
let channel: amqp.ConfirmChannel | null = null;
let connectingPromise: Promise<amqp.ConfirmChannel> | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectDelayMs = INITIAL_RECONNECT_DELAY_MS;
let isShuttingDown = false;
const assertedQueues = new Set<string>();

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

function scheduleReconnect(): void {
  if (isShuttingDown || reconnectTimer) return;
  const delay = reconnectDelayMs;
  reconnectDelayMs = Math.min(reconnectDelayMs * 2, MAX_RECONNECT_DELAY_MS);
  console.warn(`[RabbitMQ] Scheduling reconnect in ${delay}ms...`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectRabbitMQ().catch((err) => {
      console.error("[RabbitMQ] Reconnect attempt failed:", err);
    });
  }, delay);
}

function attachChannelListeners(ch: amqp.ConfirmChannel): void {
  ch.on("error", (err) => {
    console.error("[RabbitMQ] Confirm channel error:", err);
  });

  ch.on("close", () => {
    console.warn("[RabbitMQ] Confirm channel closed");
    if (channel === ch) {
      channel = null;
      assertedQueues.clear();
    }
    if (!isShuttingDown && connection) {
      scheduleReconnect();
    }
  });
}

export const isRabbitMQConnected = (): boolean => Boolean(connection && channel);

export const connectRabbitMQ = async (): Promise<amqp.ConfirmChannel> => {
  if (channel) {
    return channel;
  }

  if (connectingPromise) {
    return connectingPromise;
  }

  connectingPromise = (async () => {
    try {
      const rabbitmqUrl = withHeartbeat(resolveRabbitMQUrl());
      const target = describeRabbitMQTarget(rabbitmqUrl);

      if (!connection) {
        console.log(`[RabbitMQ] Connecting producer to ${target}...`);
        const conn = await amqp.connect(rabbitmqUrl, {
          timeout: CONNECT_TIMEOUT_MS,
        });
        connection = conn;

        conn.on("error", (err) => {
          console.error("[RabbitMQ] Connection error:", err);
        });

        conn.on("close", () => {
          console.warn("[RabbitMQ] Connection closed");
          if (connection === conn) {
            connection = null;
            channel = null;
            assertedQueues.clear();
          }
          scheduleReconnect();
        });
      }

      const ch = await connection.createConfirmChannel();
      channel = ch;
      assertedQueues.clear();
      attachChannelListeners(ch);

      reconnectDelayMs = INITIAL_RECONNECT_DELAY_MS;
      console.log(`[RabbitMQ] Producer connected and confirm channel ready (${target})`);
      return ch;
    } catch (error) {
      if (connection) {
        try {
          await connection.close();
        } catch {
          // ignore close errors during failed initialization
        }
      }
      connection = null;
      channel = null;
      assertedQueues.clear();
      console.error("[RabbitMQ] Failed to connect producer:", error);
      scheduleReconnect();
      throw error;
    } finally {
      connectingPromise = null;
    }
  })();

  return connectingPromise;
};

export const publishToQueue = async (
  queueName: string,
  message: unknown,
): Promise<void> => {
  const activeChannel = channel ?? (await connectRabbitMQ());

  if (!assertedQueues.has(queueName)) {
    await activeChannel.assertQueue(queueName, { durable: true });
    assertedQueues.add(queueName);
  }

  const payloadBuffer = Buffer.from(JSON.stringify(message));

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const finish = (err?: unknown) => {
      if (settled) return;
      settled = true;
      activeChannel.removeListener("close", onClose);
      activeChannel.removeListener("error", onError);
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    };

    const onClose = () => {
      finish(new Error(`RabbitMQ channel closed before confirming message on "${queueName}"`));
    };
    const onError = (err: Error) => {
      finish(err);
    };

    activeChannel.once("close", onClose);
    activeChannel.once("error", onError);

    const queued = activeChannel.sendToQueue(
      queueName,
      payloadBuffer,
      {
        persistent: true,
        contentType: "application/json",
      },
      (err) => {
        finish(err ?? undefined);
      },
    );

    if (!queued) {
      console.warn(`[RabbitMQ] Channel write buffer saturated for queue "${queueName}", waiting for broker confirm`);
    }
  });
};

export const closeRabbitMQ = async (): Promise<void> => {
  isShuttingDown = true;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  try {
    if (channel) {
      await channel.close();
    }
  } catch (err) {
    console.error("[RabbitMQ] Error closing channel:", err);
  } finally {
    channel = null;
    assertedQueues.clear();
  }
  try {
    if (connection) {
      await connection.close();
    }
  } catch (err) {
    console.error("[RabbitMQ] Error closing connection:", err);
  } finally {
    connection = null;
  }
};
