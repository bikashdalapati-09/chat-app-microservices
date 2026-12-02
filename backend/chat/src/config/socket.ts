import express from "express";
import http from "node:http";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { Server, type Socket } from "socket.io";
import { Messages } from "../models/messagesModel.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "DELETE"],
  },
});

const onlineUsers = new Map<string, Set<string>>();

function extractUserIdFromSocket(socket: Socket): string | null {
  const authToken =
    typeof socket.handshake.auth?.token === "string"
      ? socket.handshake.auth.token
      : undefined;
  const headerAuth =
    typeof socket.handshake.headers.authorization === "string" &&
    socket.handshake.headers.authorization.startsWith("Bearer ")
      ? socket.handshake.headers.authorization.split(" ")[1]
      : undefined;

  const token = authToken || headerAuth;
  const secret = process.env.JWT_SECRET;

  if (!token || !secret) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, secret) as JwtPayload;
    const userId = decoded?.user?._id;
    return typeof userId === "string" && userId ? userId : null;
  } catch {
    return null;
  }
}

io.use((socket, next) => {
  const userId = extractUserIdFromSocket(socket);
  if (!userId) {
    next(new Error("Unauthorized socket connection"));
    return;
  }
  socket.data.userId = userId;
  next();
});

io.on("connection", (socket) => {
  const userId = socket.data.userId as string;

  socket.join(userId);

  const userSockets = onlineUsers.get(userId) ?? new Set<string>();
  userSockets.add(socket.id);
  onlineUsers.set(userId, userSockets);

  io.emit("getOnlineUser", Array.from(onlineUsers.keys()));

  socket.on(
    "typing",
    (payload: { chatId?: string; receiverId?: string } | undefined) => {
      if (!payload?.chatId || !payload?.receiverId) return;
      io.to(payload.receiverId).emit("userTyping", {
        chatId: payload.chatId,
        userId,
      });
    },
  );

  socket.on(
    "stopTyping",
    (payload: { chatId?: string; receiverId?: string } | undefined) => {
      if (!payload?.chatId || !payload?.receiverId) return;
      io.to(payload.receiverId).emit("userStoppedTyping", {
        chatId: payload.chatId,
        userId,
      });
    },
  );

  socket.on(
    "markMessagesSeen",
    async (
      payload: { chatId?: string; receiverId?: string } | undefined,
    ) => {
      if (!payload?.chatId || !payload?.receiverId) return;
      try {
        const seenAt = new Date();
        const result = await Messages.updateMany(
          {
            chatId: payload.chatId,
            sender: { $ne: userId },
            seen: false,
          },
          {
            seen: true,
            seenAt,
          },
        );

        if (result.modifiedCount > 0) {
          io.to(payload.receiverId).emit("messagesSeen", {
            chatId: payload.chatId,
            seenBy: userId,
            seenAt: seenAt.toISOString(),
          });
        }
      } catch (error) {
        console.error("markMessagesSeen socket error:", error);
      }
    },
  );

  socket.on("disconnect", () => {
    const sockets = onlineUsers.get(userId);
    if (sockets) {
      sockets.delete(socket.id);
      if (sockets.size === 0) {
        onlineUsers.delete(userId);
      }
    }
    io.emit("getOnlineUser", Array.from(onlineUsers.keys()));
  });
});

export { app, io, server };
