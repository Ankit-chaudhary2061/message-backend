
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Conversation from '../../model/conversation-model';
import Message from '../../model/message-model';
import { UpdateConfigurationRequest } from 'twilio/lib/rest/conversations/v2/configuration';



class ChatController {

// static async sendMessage(req: Request, res: Response) {
//     try {
//         console.log("========== SEND MESSAGE START ==========");

//     const { senderId, receiverId, content } = req.body;
//     console.log("1. Body:", { senderId, receiverId, content });

//     if (!senderId || !receiverId) {
//       return res.status(400).json({
//         success: false,
//         message: "senderId and receiverId are required",
//       });
//     }
//  const file = req.file;
//     console.log("2. File:", file);

//     if (!content && !file) {
//       return res.status(400).json({
//         success: false,
//         message: "Message content or file is required",
//       });
//     }
// const participantsKey = [senderId, receiverId]
//   .sort()
//   .join("-");
//     let conversation = await Conversation.findOne({
//   participantsKey,
// });
//         console.log("Received message data:", { senderId, receiverId, content, file });
//         // Here you would typically save the message to the database and handle file storage if necessary

// if (!conversation) {
//   conversation = new Conversation({
//     participants: [senderId, receiverId],
//     participantsKey,
//   });

//   await conversation.save();
// }
//        let contentType: "text" | "image" | "video" = "text";
//     let fileUrl = "";

//     if (file) {
//       fileUrl = file.path;

//       if (file.mimetype.startsWith("image/")) {
//         contentType = "image";
//       } else if (file.mimetype.startsWith("video/")) {
//         contentType = "video";
//       }else {
//         return res.status(400).json({
//           success: false,
//           message: "Unsupported file type",
//         });
//       }
//     }else if (content?.trim()) {
//         contentType = "text";
//       }else{
//         return res.status(400).json({
//           success: false,
//           message: "Message content cannot be empty",
//         }); 
//       } 


//     const newMessage = await Message.create({
//   conversationId: conversation._id,
//   sender: senderId,
//   receiver: receiverId,
//   content: content || "",
//   imageOrVideoUrl: fileUrl,
//   contentType,
//   messageStatus: "sent",
// });

// conversation.lastMessage = newMessage._id;
// conversation.lastMessageTime = new Date();
// conversation.unReadCounts += 1;

// await conversation.save();
// const populatedMessage = await Message.findById(newMessage._id).populate("sender", "username profileImage")
// .populate("receiver", "username profileImage");

// if (req.io && req.socketUserMap) {
//   const receiverSocketId = req.socketUserMap.get(receiverId.toString());
//   if (receiverSocketId) {
//     const messagePayload = populatedMessage?.toObject?.() || populatedMessage;
//     req.io.to(receiverSocketId).emit("receive_message", {
//       ...messagePayload,
//       messageStatus: "delivered",
//     });
//     await Message.findByIdAndUpdate(newMessage._id, {
//       messageStatus: "delivered",
//     });
//   }
// }

//     return res.status(201).json({
//       success: true,
//       message: "Message sent successfully",
//       data: populatedMessage,
//     });

       



//     }catch(error :any){
//         console.error("Error sending message:", error);
//         res.status(500).json({ message: "Internal server error" });
// }
//     }
// static async sendMessage(req: Request, res: Response) {
//   try {
//     console.log("========== SEND MESSAGE START ==========");

//     const { senderId, receiverId, content } = req.body;
//     console.log("1. Body:", { senderId, receiverId, content });

//     if (!senderId || !receiverId) {
//       return res.status(400).json({
//         success: false,
//         message: "senderId and receiverId are required",
//       });
//     }

//    const file = req.file;

// if (!content && !file) {
//   return res.status(400).json({
//     success: false,
//     message: "Message content or file is required",
//   });
// }

//     const participantsKey = [senderId, receiverId].sort().join("-");
//     console.log("3. participantsKey:", participantsKey);

//     let conversation = await Conversation.findOne({
//       participantsKey,
//     });

//     console.log("4. Conversation Found:", conversation?._id);

//     if (!conversation) {
//       console.log("5. Creating new conversation...");

//       conversation = await Conversation.create({
//         participants: [senderId, receiverId],
//         participantsKey,
//       });

//       console.log("6. Conversation Created:", conversation._id);
//     }

// let contentType: "text" | "image" | "video" | "audio" = "text";

// let fileData: string | null = null;
// let fileName: string | null = null;
// let mimeType: string | null = null;

// if (file) {
//   // Convert file Buffer to HEX
//   fileData = file.buffer.toString("hex");

//   fileName = file.originalname;
//   mimeType = file.mimetype;

//   if (file.mimetype.startsWith("image/")) {
//     contentType = "image";
//   } else if (file.mimetype.startsWith("video/")) {
//     contentType = "video";
//   } else if (file.mimetype.startsWith("audio/")) {
//     contentType = "audio";
//   } else {
//     return res.status(400).json({
//       success: false,
//       message: "Unsupported file type",
//     });
//   }
// } else if (content?.trim()) {
//   contentType = "text";
// } else {
//   return res.status(400).json({
//     success: false,
//     message: "Message content cannot be empty",
//   });
// }

//     console.log("7. Creating message...");
// console.log(req.body);
// console.log(req.file);
//    const newMessage = await Message.create({
//   conversationId: conversation._id,
//   sender: senderId,
//   receiver: receiverId,

//   content: content || "",

//   fileData,
//   fileName,
//   mimeType,

//   contentType,

//   messageStatus: "sent",
// });
// console.log(req.file);
//     console.log("8. Message Created:", newMessage._id);

//     conversation.lastMessage = newMessage._id as any;
//     conversation.lastMessageTime = new Date();
//     conversation.unReadCounts += 1;

//     console.log("9. Saving conversation...");
//     await conversation.save();
//     console.log("10. Conversation Saved");

//     console.log("11. Populating message...");
//     const populatedMessage = await Message.findById(newMessage._id)
//       .populate("sender", "username profileImage")
//       .populate("receiver", "username profileImage");

//     console.log("12. Message Populated");

//     if (req.io && req.socketUserMap) {
//       console.log("13. Socket Exists");
//       console.log("req.io =", req.io);
// console.log("req.socketUserMap =", req.socketUserMap);

//       const receiverSocketId = req.socketUserMap.get(receiverId.toString());
// console.log("Map:", req.socketUserMap);
// console.log("Receiver:", receiverId);
// console.log("Socket ID:", req.socketUserMap.get(receiverId.toString()));
// console.log("req.io:", req.io);
// console.log("req.socketUserMap:", req.socketUserMap);
// console.log("Has io:", !!req.io);
// console.log("Has socketUserMap:", !!req.socketUserMap);

//       console.log("14. Receiver Socket:", receiverSocketId);

//       if (receiverSocketId) {
//         req.io.to(receiverSocketId).emit("receive_message", {
//           ...(populatedMessage?.toObject?.() || populatedMessage),
//           messageStatus: "delivered",
//         });

//         console.log("15. Socket Event Sent");

//         await Message.findByIdAndUpdate(newMessage._id, {
//           messageStatus: "delivered",
//         });

//         console.log("16. Message Status Updated");
//       }
//     }

//     console.log("17. Sending Response");

//     return res.status(201).json({
//       success: true,
//       message: "Message sent successfully",
//       data: populatedMessage,
//     });

//   } catch (error: any) {
//     console.error("SEND MESSAGE ERROR:", error);

//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// }

static async sendMessage(req: Request, res: Response) {
  try {
    console.log("========== SEND MESSAGE START ==========");

    const {
      senderId,
      receiverId,
      content,
    } = req.body;

    console.log("1. Body:", {
      senderId,
      receiverId,
      content,
    });

    // --------------------------------
    // Validate users
    // --------------------------------
    if (!senderId || !receiverId) {
      return res.status(400).json({
        success: false,
        message: "senderId and receiverId are required",
      });
    }

    // --------------------------------
    // Get uploaded file
    // --------------------------------
    const file = req.file;

    console.log("2. File:", file);

    // --------------------------------
    // Validate message
    // --------------------------------
    if (!content?.trim() && !file) {
      return res.status(400).json({
        success: false,
        message: "Message content or file is required",
      });
    }

    // --------------------------------
    // Find/Create Conversation
    // --------------------------------
    const participantsKey = [
      senderId,
      receiverId,
    ]
      .sort()
      .join("-");

    console.log(
      "3. participantsKey:",
      participantsKey
    );

    let conversation =
      await Conversation.findOne({
        participantsKey,
      });

    console.log(
      "4. Conversation Found:",
      conversation?._id
    );

    if (!conversation) {
      console.log(
        "5. Creating new conversation..."
      );

      conversation =
        await Conversation.create({
          participants: [
            senderId,
            receiverId,
          ],
          participantsKey,
        });

      console.log(
        "6. Conversation Created:",
        conversation._id
      );
    }

    // --------------------------------
    // File information
    // --------------------------------
    let contentType:
      | "text"
      | "image"
      | "video"
      | "audio" = "text";

    let fileData: string | null = null;
    let fileName: string | null = null;
    let mimeType: string | null = null;

    // --------------------------------
    // Process File
    // --------------------------------
    if (file) {
      console.log("7. Processing file...");

      // Buffer → HEX
      fileData =
        file.buffer.toString("hex");

      fileName =
        file.originalname;

      mimeType =
        file.mimetype;

      // Detect file type
      if (
        file.mimetype.startsWith(
          "image/"
        )
      ) {
        contentType = "image";
      } else if (
        file.mimetype.startsWith(
          "video/"
        )
      ) {
        contentType = "video";
      } else if (
        file.mimetype.startsWith(
          "audio/"
        )
      ) {
        contentType = "audio";
      } else {
        return res.status(400).json({
          success: false,
          message:
            "Unsupported file type",
        });
      }
    } else {
      // Text message
      contentType = "text";
    }

    console.log(
      "8. Content Type:",
      contentType
    );

    // --------------------------------
    // Create Message
    // --------------------------------
    const newMessage =
      await Message.create({
        conversationId:
          conversation._id,

        sender: senderId,

        receiver: receiverId,

        content: content || "",

        fileData,

        fileName,

        mimeType,

        contentType,

        messageStatus: "sent",
      });

    console.log(
      "9. Message Created:",
      newMessage._id
    );

    // --------------------------------
    // Update Conversation
    // --------------------------------
    conversation.lastMessage =
      newMessage._id as any;

    conversation.lastMessageTime =
      new Date();

    conversation.unReadCounts += 1;

    await conversation.save();

    console.log(
      "10. Conversation Saved"
    );

    // --------------------------------
    // Populate Message
    // --------------------------------
    const populatedMessage =
      await Message.findById(
        newMessage._id
      )
        .populate(
          "sender",
          "username profileImage"
        )
        .populate(
          "receiver",
          "username profileImage"
        );

    console.log(
      "11. Message Populated"
    );

    // --------------------------------
    // Socket
    // --------------------------------
    if (
      req.io &&
      req.socketUserMap
    ) {
      const receiverSocketId =
        req.socketUserMap.get(
          receiverId.toString()
        );

      console.log(
        "12. Receiver Socket:",
        receiverSocketId
      );

      if (receiverSocketId) {
        req.io
          .to(receiverSocketId)
          .emit(
            "receive_message",
            {
              ...(populatedMessage?.toObject?.() ||
                populatedMessage),

              messageStatus:
                "delivered",
            }
          );

        console.log(
          "13. Socket Event Sent"
        );

        await Message.findByIdAndUpdate(
          newMessage._id,
          {
            messageStatus:
              "delivered",
          }
        );

        console.log(
          "14. Message Status Updated"
        );
      }
    }

    // --------------------------------
    // Response
    // --------------------------------
    return res.status(201).json({
      success: true,
      message:
        "Message sent successfully",

      data: populatedMessage,
    });
  } catch (error: any) {
    console.error(
      "SEND MESSAGE ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to send message",
    });
  }
}
static async getConversation(req: Request, res: Response) {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate(
        "participants",
        "username profileImage isOnline lastSeen"
      )
      .populate({
        path: "lastMessage",
        populate: [
          { 
            path: "sender",
            select: "username profileImage",
          },
          {
            path: "receiver",
            select: "username profileImage",
          },
        ],
      })
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Conversations fetched successfully",
      data: conversations,
    });
  } catch (error) {
    console.error("Error fetching conversations:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}


static async getMessages(req: Request, res: Response) {
  try {
    const userId = req.user?._id;
    const conversationId = req.params.conversationId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
  
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }
    if (!conversation.participants.includes(userId)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }
    const messages = await Message.find({
      conversationId,
    })
      .populate("sender", "username profileImage")
      .populate("receiver", "username profileImage")
      .sort({ createdAt: 1 });

      await Message.updateMany({ conversationId, receiver: userId ,messageStatus: { $in: ["sent", "delivered"] }},{$set: { messageStatus: "read" }});
      conversation.unReadCounts = 0;
      await conversation.save();
    
    return res.status(200).json({
      success: true,
      message: "Messages fetched successfully",
      data: messages,
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

static async markasRead(req: Request, res: Response) {
  try {
    const userId = req.user?._id;
  const messageId = req.body.messageId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
    let messages = await Message.find({
  _id: { $in: messageId },
  receiver: userId,
});
    if (!messages.length) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }
  await Message.updateMany(
  {
    _id: { $in: messageId },
    receiver: userId,
  },
  {
    $set: { messageStatus: "read" },
  }
);
    if (req.io && req.socketUserMap) {
      for(const message of messages){
        const senderSocketId = req.socketUserMap.get(message.sender.toString());
        if (senderSocketId) {
          const updatedMessage ={
            messageId: message._id,
            messageStatus: "read",
          }
          req.io.to(senderSocketId).emit("message_read_receipt", updatedMessage);
          await message.save();
        }

      }
    }

    return res.status(200).json({
      success: true,
      message: "Messages marked as read successfully",
    });
  } catch (error) {
    console.error("Error marking messages as read:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

static async deleteMessage(req: Request, res: Response) {
  try {
    const userId = req.user?._id;
    const messageId = req.params.messageId;   
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }
    if (message.sender.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }
    await Message.findByIdAndDelete(messageId);
    if(req.io && req.socketUserMap){
      const receiverSocketId = req.socketUserMap.get(message.receiver.toString());
      if (receiverSocketId) {
        req.io.to(receiverSocketId).emit("messageDeleted", { messageId });
      }
    }
    return res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting message:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
static async editMessage(req: Request, res: Response) {
  try {
    const userId = req.user?._id; 
    const messageId = req.params.messageId;
    const { content } = req.body;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    } 
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }
    if (message.sender.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }
    message.content = content;
    message.isEdited = true;
    await message.save();
    return res.status(200).json({
      success: true,
      message: "Message edited successfully",
      data: message,
    });
  } catch (error) {
    console.error("Error editing message:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  } 
}

static async deleteConversation(req: Request, res: Response) {
  try {
    const userId = req.user?._id; 
    const conversationId = req.params.conversationId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    
    }
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }
    if (!conversation.participants.includes(userId)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }
    await Message.deleteMany({ conversationId });
    await Conversation.findByIdAndDelete(conversationId);
    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting conversation:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
static async addReaction(req: Request, res: Response) {
  try {
    const userId = req.user?._id;
    const { messageId, emoji } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    // Check if this user has already reacted
    const existingReaction = message.reactions.find(
      (reaction: any) =>
        reaction.user.toString() === userId.toString()
    );

    if (existingReaction) {
      // Update existing reaction
      existingReaction.emoji = emoji;
    } else {
      // Add new reaction
      message.reactions.push({
        user: userId,
        emoji,
      });
    }

    await message.save();

    const updatedMessage = await Message.findById(messageId)
      .populate("sender", "username profileImage")
      .populate("receiver", "username profileImage")
      .populate("reactions.user", "username profileImage");

    if (req.io && req.socketUserMap) {
      const receiverSocketId = req.socketUserMap.get(
        message.receiver.toString()
      );

      const senderSocketId = req.socketUserMap.get(
        message.sender.toString()
      );

      if (receiverSocketId) {
        req.io
          .to(receiverSocketId)
          .emit("reaction_updated", updatedMessage);
      }

      if (senderSocketId) {
        req.io
          .to(senderSocketId)
          .emit("reaction_updated", updatedMessage);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Reaction added successfully",
      data: updatedMessage,
    });
  } catch (error) {
    console.error("Error adding reaction:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}


}
export default ChatController;