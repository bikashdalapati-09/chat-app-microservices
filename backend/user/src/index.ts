import express from 'express'
import dotenv from 'dotenv'
import connectDB from './config/db.js';
dotenv.config()
import {createClient} from 'redis'
import userRoutes from './routes/userRouter.js'
import { closeRabbitMQ, connectRabbitMQ, isRabbitMQConnected } from './config/rabitmq.js';
import cors from 'cors'



const app = express();
app.use(cors())
app.use(express.json())

app.use("/api/v1", userRoutes)

connectDB();
connectRabbitMQ().catch((error) => {
    console.error("RabbitMQ startup connection failed. OTP emails will be unavailable until RabbitMQ is running:", error);
});
const redisUrl = process.env.REDIS_URL
if (!redisUrl) {
    throw new Error('REDIS_URL is not configured')
}

export const redisClient = createClient({
    url: redisUrl,
})

redisClient.on("error", (err) => {
    console.error("[Redis] Client error:", err);
});

redisClient.on("reconnecting", () => {
    console.warn("[Redis] Reconnecting...");
});

redisClient.on("ready", () => {
    console.log("[Redis] Client ready");
});

redisClient.connect().then(() => console.log("connected to redis")).catch(console.error)

app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        service: "user",
        redisReady: redisClient.isReady,
        rabbitmqConnected: isRabbitMQConnected(),
        uptimeSeconds: Math.floor(process.uptime()),
    });
});

const port = process.env.PORT || 3001

const server = app.listen(port, () => {
    console.log(`server is running on port ${port}`)
})

const shutdown = async (signal: string) => {
    console.log(`[User Service] Received ${signal}, shutting down gracefully...`);
    await closeRabbitMQ();
    await redisClient.quit().catch(() => undefined);
    server.close(() => process.exit(0));
};

process.on("SIGINT", () => {
    void shutdown("SIGINT");
});
process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
});