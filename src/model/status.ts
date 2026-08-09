import mongoose from "mongoose";

const statusSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Text status content
    content: {
      type: String,
      default: "",
    },

    // HEX data for image/video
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
      enum: ["text", "image", "video"],
      required: true,
    },

    viewers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    expireAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Status = mongoose.model("Status", statusSchema);

export default Status;