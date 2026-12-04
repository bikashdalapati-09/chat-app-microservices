import express from 'express'
import dotenv from 'dotenv'
import { getMailServiceStatus, startOptConsumer, stopOptConsumer } from './consumer.js'
dotenv.config()

const app = express()

const port = process.env.PORT || 3002

app.get("/", (_req, res) => {
    const status = getMailServiceStatus();
    res.status(200).json({
        status: "ok",
        service: "mail",
        ...status,
        uptimeSeconds: Math.floor(process.uptime()),
    });
});

app.get("/health", (_req, res) => {
    const status = getMailServiceStatus();
    const healthy =
        status.rabbitmqConnected && status.consumerActive && status.providerConfigured;
    res.status(healthy ? 200 : 503).json({
        status: healthy ? "ok" : "degraded",
        service: "mail",
        ...status,
        uptimeSeconds: Math.floor(process.uptime()),
    });
});

void startOptConsumer();

const server = app.listen(port, () => {
    console.log(`Mail Server is running on port ${port}`)
})

const shutdown = async (signal: string) => {
    console.log(`[Mail Service] Received ${signal}, shutting down gracefully...`);
    await stopOptConsumer();
    server.close(() => process.exit(0));
};

process.on("SIGINT", () => {
    void shutdown("SIGINT");
});
process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
});