import { Server } from "socket.io";
import User from "../model/user-model";
import Message from "../model/message-model";
import handleVideoCallEvent from "./video-call-services";

interface ExtendedSocketServer extends Server {
    socketUserMap: Map<string, string>;
}

const onlineUsers = new Map<string, string>();
 const typingUsers = new Map<string, any>();


 export const socketService = (server: any) => {
    const io = new Server(server, {
        cors: {
            origin: process.env.CLIENT_URL,
            methods: ["GET", "POST", "PUT", "DELETE" ,"options"],
                credentials: true

        },
        pingTimeout: 60000,
    }) as ExtendedSocketServer;
    io.on("connection", (socket) => {
        console.log("a user connected: " + socket.id);
        let userId: string | null = null;

socket.on("user-connected", async (connectingUserId: string) => {
  try {
    console.log("\n==============================");
    console.log("🔥 USER CONNECTED EVENT");
    console.log("==============================");

    console.log("User ID:", connectingUserId);
    console.log("Socket ID:", socket.id);

    userId = connectingUserId;
    socket.userId = userId;

    // Store online user
    onlineUsers.set(userId, socket.id);

    console.log("\n📌 Current Online Users:");
    console.table(
      [...onlineUsers.entries()].map(([userId, socketId]) => ({
        userId,
        socketId,
      }))
    );

    socket.join(userId);

    await User.findByIdAndUpdate(userId, {
      isOnline: true,
      lastSeen: new Date(),
    });

    io.emit("user-status", {
      userId,
      isOnline: true,
    });

    console.log("✅ User registered successfully.");
    console.log("==============================\n");
  } catch (error) {
    console.error("❌ Error handling user-connected:", error);
  }
});

        // socket.on("user-connected", async (connectingUserId: string) => {
        //    try{
        //     userId = connectingUserId;
        //     socket.userId = userId;
        //     // map userId -> socketId for easy lookup
        //     onlineUsers.set(userId, socket.id);
        //     socket.join(userId);


        //     await User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() });

        //     io.emit("user-status", { userId, isOnline: true });

        //    } catch (error) {
        //     console.error("Error occurred while handling user connection:", error);
        //    }
        // });
       socket.on(
    "get_user_status",
    async (
        requestedUserId: string,
        callback: (
            status: {
                userId: string;
                isOnline: boolean;
                lastSeen: Date;
            }
        ) => void
    ) => {
        try {
            const isOnline = onlineUsers.has(requestedUserId);

            const user = await User.findById(requestedUserId);

            callback({
                userId: requestedUserId,
                isOnline,
                lastSeen: user?.lastSeen || new Date(),
            });
        } catch (error) {
            console.error("Error getting user status:", error);

            callback({
                userId: requestedUserId,
                isOnline: false,
                lastSeen: new Date(),
            });
        }
    }
);
socket.on(
  "send_message",
  async (data: {
    senderId: string;
    recipientId: string;
    content: string;
  }) => {
    try {
      // 1. Save message in database first (IMPORTANT)
      const message = await Message.create({
        sender: data.senderId,
        receiver: data.recipientId,
        content: data.content,
        messageStatus: "sent",
        createdAt: new Date(),
      });

      // 2. Find receiver socket
      const receiverSocketId = onlineUsers.get(data.recipientId);

      // 3. If receiver is online → send real-time message
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("receive_message", message);
      }

      // 4. (Optional) also send back to sender with DB data
      const senderSocketId = onlineUsers.get(data.senderId);

      if (senderSocketId) {
        io.to(senderSocketId).emit("message_sent", message);
      }

    } catch (error) {
      console.error("Error occurred while sending message:", error);

      socket.emit("message-error", {
        message: "Failed to send message. Please try again."
      });
    }
  }
);

        // socket.on("send_message", (data: { senderId: string; recipientId: string; content: string }) => {
        //     try {
        //         const receiverSocketId = onlineUsers.get(data.recipientId);
        //         if (receiverSocketId) {
        //             io.to(receiverSocketId).emit("receive_message", data);
        //         }
        //     } catch (error) {
        //         console.error("Error occurred while sending message:", error);
        //         socket.emit("message-error", { message: "Failed to send message. Please try again." });
        //     }
           
     

        // });
        // socket.on("message_read", async (data: { messageId: string | string[]; senderId: string }) => {
        //     try {
        //        const messageIds = Array.isArray(data.messageId) ? data.messageId : [data.messageId];
        //        await Message.updateMany({ _id: { $in: messageIds } }, { $set: { messageStatus: "read" } });
        //        const senderSocketId = onlineUsers.get(data.senderId);
        //        if (senderSocketId) {
        //            messageIds.forEach((messageId: string) => {
        //                io.to(senderSocketId).emit("message_read_receipt", { messageId, messageStatus: "read" });
        //            });
        //        }
        //     } catch (error) {
        //         console.error("Error occurred while sending read receipt:", error);
        //         socket.emit("read-receipt-error", { message: "Failed to send read receipt. Please try again." });
        //     }
        // });
        socket.on(
  "message_read",
  async (data: { messageId: string | string[]; senderId: string }) => {
    try {
      // 1. Normalize messageId into array
      const messageIds = Array.isArray(data.messageId)
        ? data.messageId
        : [data.messageId];

      // 2. Update all messages in DB → mark as read
      await Message.updateMany(
        { _id: { $in: messageIds } },
        { $set: { messageStatus: "read" } }
      );

      // 3. Find sender socket
      const senderSocketId = onlineUsers.get(data.senderId);

      // 4. Notify sender in real-time
      if (senderSocketId) {
        messageIds.forEach((messageId: string) => {
          io.to(senderSocketId).emit("message_read_receipt", {
            messageId,
            messageStatus: "read",
          });
        });
      }
    } catch (error) {
      console.error(
        "Error occurred while sending read receipt:",
        error
      );

      socket.emit("read-receipt-error", {
        message: "Failed to send read receipt. Please try again.",
      });
    }
  }
);

       socket.on(
  "typing",
  (data: { conversationId: string; receiverId: string }) => {
    try {
      if (!userId || !data.conversationId || !data.receiverId) return;

      if (!typingUsers.has(userId)) {
        typingUsers.set(userId, {});
      }

      const userTyping = typingUsers.get(userId) as Record<string, any>;
      userTyping[data.conversationId] = true;

      const receiverSocketId = onlineUsers.get(data.receiverId);

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("typing", {
          conversationId: data.conversationId,
          isTyping: true,
        });
      }

      if (userTyping[`${data.conversationId}_timeout`]) {
        clearTimeout(userTyping[`${data.conversationId}_timeout`]);
      }

      userTyping[`${data.conversationId}_timeout`] = setTimeout(() => {
        userTyping[data.conversationId] = false;

        if (receiverSocketId) {
          io.to(receiverSocketId).emit("typing", {
            conversationId: data.conversationId,
            isTyping: false,
          });
        }
      }, 3000);

      socket.to(data.receiverId).emit("typing", {
        userId,
        conversationId: data.conversationId,
        isTyping: true,
      });

    } catch (error) {
      console.error("Error occurred while sending typing indicator:", error);

      socket.emit("typing-error", {
        message: "Failed to send typing indicator. Please try again.",
      });
    }
  }
);
socket.on(
  "typing_stop",
  (data: { conversationId: string; receiverId: string }) => {
    try {
      if (!userId || !data.conversationId || !data.receiverId) return;

      // 1. Check if user exists in typing map
      if (typingUsers.has(userId)) {
        const userTyping = typingUsers.get(userId);

        // 2. Stop typing for this conversation
        userTyping[data.conversationId] = false;

        // 3. Clear auto timeout if exists
        const timeoutKey = `${data.conversationId}_timeout`;

        if (userTyping[timeoutKey]) {
          clearTimeout(userTyping[timeoutKey]);
          delete userTyping[timeoutKey];
        }
      }

      // 4. Find receiver socket
      const receiverSocketId = onlineUsers.get(data.receiverId);

      // 5. Notify receiver: STOP typing
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("typing", {
          userId,
          conversationId: data.conversationId,
          isTyping: false,
        });
      }
    } catch (error) {
      console.error("Error occurred while stopping typing indicator:", error);

      socket.emit("typing-error", {
        message: "Failed to stop typing indicator. Please try again.",
      });
    }
  }
);
//         socket.on("add_reaction",async (data: { messageId: string; userId: string; reactionUserId: string , emoji: string   }) => {
//             try{
//                 const message = await Message.findById(data.messageId);
//                 if (!message) {
//                     socket.emit("reaction-error", { message: "Message not found." });
//                     return;
//                 }
//                const existingReactionIndex = message.reactions.findIndex(
//   (r) => r.user.toString() === data.userId
// );

// if (existingReactionIndex > -1) {
//  const exiting = message.reactions[existingReactionIndex].emoji = data.emoji;
//  if(exiting === data.emoji){
//     message.reactions.splice(existingReactionIndex, 1);
//  }else{    message.reactions[existingReactionIndex].emoji = data.emoji;
//  }

// }else{
//     message.reactions.push({ user: data.userId, emoji: data.emoji });
// }
// await message.save();
// const populatedMessage = await Message.findById(message._id).populate("sender", "username profileImage").populate("receiver", "username").populate("reactions.user", "username").lean();
// const reactionUpdate={
//     messageId: message._id,
//     reactions: populatedMessage?.reactions || [],
  
// }
// const senderSocketId = onlineUsers.get(populatedMessage?.sender._id.toString() || "");
// if (senderSocketId) {
//     io.to(senderSocketId).emit("reaction_updated", reactionUpdate);
// }
// const receiverSocketId = onlineUsers.get(populatedMessage?.receiver._id.toString() || "");
// if (receiverSocketId) {
//     io.to(receiverSocketId).emit("reaction_updated", reactionUpdate);
// }
//             }catch (error) {
//                 console.error("Error occurred while adding reaction:", error);
//                 socket.emit("reaction-error", { message: "Failed to add reaction. Please try again." });
//             }
//         })
socket.on(
  "add_reaction",
  async (data: {
    messageId: string;
    userId: string;
    reactionUserId: string;
    emoji: string;
  }) => {
    try {
      const message = await Message.findById(data.messageId);

      if (!message) {
        socket.emit("reaction-error", {
          message: "Message not found.",
        });
        return;
      }

      const existingReaction = message.reactions.find((reaction) =>
        reaction.user.equals(data.userId)
      );

      // ==========================
      // Remove reaction (clicked same emoji)
      // ==========================
      if (existingReaction && existingReaction.emoji === data.emoji) {
        await Message.findByIdAndUpdate(data.messageId, {
          $pull: {
            reactions: {
              user: data.userId,
            },
          },
        });
      }

      // ==========================
      // Update reaction
      // ==========================
      else if (existingReaction) {
        await Message.findOneAndUpdate(
          {
            _id: data.messageId,
            "reactions.user": data.userId,
          },
          {
            $set: {
              "reactions.$.emoji": data.emoji,
            },
          }
        );
      }

      // ==========================
      // Add new reaction
      // ==========================
      else {
        await Message.findByIdAndUpdate(data.messageId, {
          $push: {
            reactions: {
              user: data.userId,
              emoji: data.emoji,
            },
          },
        });
      }

      // ==========================
      // Reload updated message
      // ==========================
      const populatedMessage = await Message.findById(data.messageId)
        .populate("sender", "username profileImage")
        .populate("receiver", "username profileImage")
        .populate("reactions.user", "username profileImage");

      if (!populatedMessage) {
        socket.emit("reaction-error", {
          message: "Unable to load updated message.",
        });
        return;
      }

      const senderId = populatedMessage.sender._id.toString();
      const receiverId = populatedMessage.receiver._id.toString();

      const senderSocketId = onlineUsers.get(senderId);
      const receiverSocketId = onlineUsers.get(receiverId);

      // Send to sender
      if (senderSocketId) {
        io.to(senderSocketId).emit(
          "reaction_updated",
          populatedMessage
        );
      }

      // Send to receiver
      if (
        receiverSocketId &&
        receiverSocketId !== senderSocketId
      ) {
        io.to(receiverSocketId).emit(
          "reaction_updated",
          populatedMessage
        );
      }
    } catch (error) {
      console.error("Reaction Error:", error);

      socket.emit("reaction-error", {
        message: "Failed to add reaction.",
      });
    }
  }
);

handleVideoCallEvent(socket,io,onlineUsers)
const handleDisconnect = async (socket: any, userId: string | null) => {
    try {
        if (!userId) return;

        if (typingUsers.has(userId)) {
            const userTyping = typingUsers.get(userId) as Record<string, any>;

            Object.keys(userTyping).forEach((conversationId) => {
                if (conversationId.endsWith("_timeout")) {
                    clearTimeout(userTyping[conversationId]);
                    delete userTyping[conversationId];
                } else {
                    const receiverSocketId = onlineUsers.get(conversationId);

                    if (receiverSocketId) {
                        io.to(receiverSocketId).emit("typing", {
                            userId,
                            conversationId,
                            isTyping: false,
                        });
                    }
                }
            });

            typingUsers.delete(userId);
        }

        onlineUsers.delete(userId);

        const lastSeen = new Date();

        await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen,
        });

        io.emit("user-status", {
            userId,
            isOnline: false,
            lastSeen,
        });

        socket.leave(userId);
        console.log("User disconnected:", userId);
    } catch (error) {
        console.error("Error occurred while handling disconnect:", error);
    }
};

socket.on("disconnect", handleDisconnect)
 
    });
    io.socketUserMap = onlineUsers;
    return io;
};