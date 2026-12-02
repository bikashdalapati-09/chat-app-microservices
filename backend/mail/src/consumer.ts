import amqp from "amqplib";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const QUEUE_NAME = "send-otp";
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleConsumerReconnect(): void {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    void startOptConsumer();
  }, 5000);
}

function createMailTransporter() {
  const smtpUser = process.env.USER;
  const smtpPass = process.env.PASS;

  if (!smtpUser || !smtpPass) {
    throw new Error("Mail service USER or PASS environment variable is missing");
  }

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
}

export const startOptConsumer = async () => {
  try {
    const rabbitmqUrl = process.env.RABBITMQ_URL;

    if (!rabbitmqUrl) {
      throw new Error("RABBITMQ_URL is missing");
    }

    const connection = await amqp.connect(rabbitmqUrl);

    connection.on("error", (err) => {
      console.error("Mail RabbitMQ connection error:", err);
    });

    connection.on("close", () => {
      console.warn("Mail RabbitMQ connection closed. Reconnecting in 5s...");
      scheduleConsumerReconnect();
    });

    const channel = await connection.createChannel();
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    await channel.prefetch(1);

    console.log("mail consumer rabbitmq started, listening for otp");

    channel.consume(QUEUE_NAME, async (msg) => {
      if (!msg) return;

      let payload: { to?: string; subject?: string; body?: string };
      try {
        payload = JSON.parse(msg.content.toString()) as {
          to?: string;
          subject?: string;
          body?: string;
        };
      } catch (parseError) {
        console.error("Malformed OTP queue message, discarding:", parseError);
        channel.nack(msg, false, false);
        return;
      }

      const { to, subject, body } = payload;
      if (!to || !subject || !body) {
        console.error("Incomplete OTP queue payload, discarding:", payload);
        channel.nack(msg, false, false);
        return;
      }

      try {
        const transporter = createMailTransporter();

        await transporter.sendMail({
          from: `"ChatApp" <${process.env.USER}>`,
          to,
          subject,
          text: body,
        });

        console.log(`mail sent to ${to}`);
        channel.ack(msg);
      } catch (error) {
        console.error("failed to send otp email:", error);
        channel.nack(msg, false, true);
      }
    });
  } catch (error) {
    console.error("failed to start rabbitmq consumer, retrying in 5s:", error);
    scheduleConsumerReconnect();
  }
};
