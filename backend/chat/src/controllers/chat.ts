import axios from "axios";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import { io } from "../config/socket.js";
import TryCatch from "../config/TryCatch.js";
import type { AuthenticatedRequest } from "../middleware/isAuth.js";
import { Chat } from "../models/chatModel.js";
import { Messages } from "../models/messagesModel.js";

export const createNewChat = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const { otherUserId } = req.body;

    if (!otherUserId) {
      res.status(400).json({
        message: "Other userid is required",
      });
      return;
    }

    const existingChat = await Chat.findOne({
      users: { $all: [userId, otherUserId], $size: 2 },
    });

    if (existingChat) {
      res.json({
        message: "already exist",
        chatId: existingChat._id,
      });
      return;
    }

    const newChat = await Chat.create({
      users: [userId, otherUserId],
    });

    io.to(otherUserId.toString()).emit("newChat", {
      chatId: newChat._id.toString(),
    });

    res.status(200).json({
      message: "new chat created",
      chatId: newChat._id,
    });
  },
);

export const getAllChat = TryCatch(async (req: AuthenticatedRequest, res) => {
  const userId = req.user?._id;

  if (!userId) {
    res.status(400).json({
      message: "User id is missing",
    });
    return;
  }

  const chats = await Chat.find({ users: userId }).sort({ updatedAt: -1 });

  const chatWithUserData = await Promise.all(
    chats.map(async (chat) => {
      const otherUserId = chat.users.find((id) => id !== userId);

      const unseenCount = await Messages.countDocuments({
        chatId: chat._id,
        sender: { $ne: userId },
        seen: false,
      });

      try {
        const { data } = await axios.get(
          `${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`,
        );

        return {
          user: data,
          chat: {
            ...chat.toObject(),
            latestMessage: chat.latestMessage || null,
            unseenCount: unseenCount,
          },
        };
      } catch (error) {
        console.log(error);
        return {
          user: { _id: otherUserId, name: "Unknown User" },
          chat: {
            ...chat.toObject(),
            latestMessage: chat.latestMessage || null,
            unseenCount: unseenCount,
          },
        };
      }
    }),
  );

  res.json({
    chats: chatWithUserData,
  });
});

export const sendMessage = TryCatch(async (req: AuthenticatedRequest, res) => {
  const senderId = req.user?._id;
  const { chatId, text } = req.body;
  const imgFile = req.file;

  if (!senderId) {
    res.status(401).json({
      message: "unauthorise",
    });
    return;
  }

  if (!chatId) {
    res.status(400).json({
      message: "chat id required",
    });
    return;
  }

  if (!text && !imgFile) {
    res.status(400).json({
      message: "either text or img is required ",
    });
    return;
  }

  const chat = await Chat.findById(chatId);

  if (!chat) {
    res.status(404).json({
      message: "Chat not found",
    });
    return;
  }

  const isUserInChat = chat.users.some(
    (userId) => userId.toString() === senderId.toString(),
  );

  if (!isUserInChat) {
    res.status(403).json({
      message: "You are not the participant in that chat",
    });
    return;
  }

  const otherUserId = chat.users.find(
    (userId) => userId.toString() !== senderId.toString(),
  );

  if (!otherUserId) {
    res.status(401).json({
      message: "No other user",
    });
    return;
  }

  // Socket setup

  const messageData: any = {
    chatId: chatId,
    sender: senderId,
    seen: false,
    seenAt: undefined,
  };

  if (imgFile) {
    messageData.image = {
      url: imgFile.path,
      publicId: imgFile.filename,
    };
    ((messageData.messageType = "image"), (messageData.text = text || ""));
  } else {
    messageData.text = text;
    messageData.messageType = "text";
  }

  const message = new Messages(messageData);
  const savedMessage = await message.save();

  const latestMessageText = imgFile ? "📷 image" : text;
  await Chat.findByIdAndUpdate(
    chatId,
    {
      latestMessage: {
        text: latestMessageText,
        sender: senderId,
      },
      updatedAt: new Date(),
    },
    { new: true },
  );

  // emit to socket
  const socketPayload = {
    message: savedMessage,
    chatId: chatId.toString(),
    sender: senderId.toString(),
  };
  io.to(otherUserId.toString()).emit("newMessage", socketPayload);
  io.to(senderId.toString()).emit("newMessage", socketPayload);

  res.status(201).json({
    message: savedMessage,
    sender: senderId,
  });
});


export const getMessageByChat = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const chatId = req.params.chatId;

    // 1. Validate user
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // 2. Validate chat ID
    if (!chatId) {
      return res.status(400).json({
        message: "Chat ID required",
      });
    }

    // 3. Find chat
    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({
        message: "Chat not found",
      });
    }

    // 4. Check whether user belongs to this chat
    const isUserInChat = chat.users.some(
      (id) => id.toString() === userId.toString()
    );

    if (!isUserInChat) {
      return res.status(403).json({
        message: "You are not a participant of this chat",
      });
    }

    // 5. Find unread messages from other users
    const messagesToMarkSeen = await Messages.find({
      chatId,
      sender: { $ne: userId },
      seen: false,
    });

    // 6. Mark messages as seen
    await Messages.updateMany(
      {
        chatId,
        sender: { $ne: userId },
        seen: false,
      },
      {
        seen: true,
        seenAt: new Date(),
      }
    );

    // 7. Fetch all messages
    const messages = await Messages.find({
      chatId,
    }).sort({ createdAt: 1 });

    // 8. Find the other participant
    const otherUserId = chat.users.find(
      (id) => id.toString() !== userId.toString()
    );

    if (!otherUserId) {
      return res.status(400).json({
        message: "No other user found",
      });
    }

    // 9. Fetch other user's details
    try {
      const { data } = await axios.get(
        `${process.env.USER_SERVICE}/api/v1/user/${otherUserId.toString()}`
      );

      // 10. Socket work
      // Notify the other user about read messages here.
      if (messagesToMarkSeen.length > 0) {
        io.to(otherUserId.toString()).emit("messagesSeen", {
          chatId: chatId.toString(),
          seenBy: userId.toString(),
          seenAt: new Date().toISOString(),
        });
      }

      return res.status(200).json({
        success: true,
        messages,
        user: data,
      });

    } catch (error) {
      console.log("User service error:", error);

      return res.status(200).json({
        success: true,
        messages,
        user: {
          _id: otherUserId,
          name: "Unknown User",
        },
      });
    }
  }
);

export const deleteChat = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const chatId = req.params.chatId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (typeof chatId !== "string" || !mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        message: "Valid Chat ID required",
      });
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({
        message: "Chat not found",
      });
    }

    const isUserInChat = chat.users.some(
      (id) => id.toString() === userId.toString(),
    );

    if (!isUserInChat) {
      return res.status(403).json({
        message: "You are not a participant of this chat",
      });
    }

    const imageMessages = await Messages.find({
      chatId,
      messageType: "image",
      "image.publicId": { $exists: true, $ne: null },
    }).select("image.publicId");

    if (imageMessages.length > 0) {
      await Promise.allSettled(
        imageMessages
          .map((msg) => msg.image?.publicId)
          .filter((publicId): publicId is string => Boolean(publicId))
          .map((publicId) => cloudinary.uploader.destroy(publicId)),
      );
    }

    await Messages.deleteMany({ chatId });
    await Chat.findByIdAndDelete(chatId);

    chat.users.forEach((participantId) => {
      io.to(participantId.toString()).emit("chatDeleted", { chatId });
    });

    return res.status(200).json({
      message: "Chat deleted successfully",
      chatId,
    });
  },
);
