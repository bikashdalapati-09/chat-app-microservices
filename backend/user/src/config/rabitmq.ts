import amqp from "amqplib";

let connection: amqp.ChannelModel | null = null;
let channel: amqp.Channel | null = null;
let connectingPromise: Promise<amqp.Channel> | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleReconnect(): void {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectRabbitMQ().catch((err) => {
      console.error("RabbitMQ reconnect attempt failed:", err);
    });
  }, 5000);
}

export const connectRabbitMQ = async (): Promise<amqp.Channel> => {
  if (channel) {
    return channel;
  }

  if (connectingPromise) {
    return connectingPromise;
  }

  connectingPromise = (async () => {
    try {
      const rabbitmqUrl = process.env.RABBITMQ_URL;

      if (!rabbitmqUrl) {
        throw new Error("RABBITMQ_URL is missing");
      }

      const conn = await amqp.connect(rabbitmqUrl);
      connection = conn;

      conn.on("error", (err) => {
        console.error("RabbitMQ connection error:", err);
      });

      conn.on("close", () => {
        console.warn("RabbitMQ connection closed. Reconnecting in 5s...");
        connection = null;
        channel = null;
        scheduleReconnect();
      });

      const ch = await conn.createChannel();
      channel = ch;

      ch.on("error", (err) => {
        console.error("RabbitMQ channel error:", err);
      });

      ch.on("close", () => {
        channel = null;
      });

      console.log("RabbitMQ connected successfully");
      return ch;
    } catch (error) {
      connection = null;
      channel = null;
      console.error("Failed to connect RabbitMQ:", error);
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

  await activeChannel.assertQueue(queueName, { durable: true });

  const queued = activeChannel.sendToQueue(
    queueName,
    Buffer.from(JSON.stringify(message)),
    {
      persistent: true,
    },
  );

  if (!queued) {
    await new Promise<void>((resolve) => {
      activeChannel.once("drain", resolve);
    });
  }
};
