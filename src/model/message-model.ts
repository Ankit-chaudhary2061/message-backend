import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    content: {
      type: String,
      default: "",
    },

    // HEX data of image/video
    fileData: {
      type: String,
      default: null,
    },

    // Original file name
    fileName: {
      type: String,
      default: null,
    },

    // image/png, image/jpeg, video/mp4, etc.
    mimeType: {
      type: String,
      default: null,
    },

    contentType: {
      type: String,
      enum: ["text", "image", "video", "audio"],
      default: "text",
    },

    reactions: [
      {
        _id: false,

        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        emoji: {
          type: String,
          required: true,
        },
      },
    ],

    isEdited: {
      type: Boolean,
      default: false,
    },

    messageStatus: {
      type: String,
      enum: ["sent", "delivered", "read"],
      default: "sent",
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Message = mongoose.model("Message", messageSchema);

export default Message;