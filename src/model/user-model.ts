import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    phoneNumber: {
      type: String,
      unique: true,
      sparse: true,
      default: null,
    },

    phoneSuffix: {
      type: String,
      default: null,
    },

    email: {
      type: String,
      unique: true,
      sparse: true,
      default: null,
      validate: {
        validator: function (v: string) {
          if (!v) return true;
          return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(v);
        },
        message: "Invalid email format",
      },
    },

    username: {
      type: String,
      default: null,
      trim: true,
    },

    profileImage: {
      url: { type: String, default: null },
      public_id: { type: String, default: null },
    },

    about: {
      type: String,
      default: "",
    },

    lastSeen: {
      type: Date,
      default: null,
    },

    isOnline: {
      type: Boolean,
      default: false,
    },

    // =========================
    // AUTH STATUS
    // =========================
    isVerified: {
      type: Boolean,
      default: false,
    },

    isAuthenticated: {
      type: Boolean,
      default: false,
    },

    agreed: {
      type: Boolean,
      default: false,
    },

    // =========================
    // OTP FIELDS (EMAIL)
    // =========================
    emailOtp: {
      type: String,
      default: null,
    },

    emailOtpExpires: {
      type: Date,
      default: null,
    },

    // =========================
    // OTP FIELDS (PHONE - TWILIO)
    // =========================
    phoneOtp: {
      type: String,
      default: null,
    },

    phoneOtpExpires: {
      type: Date,
      default: null,
    },

    // =========================
    // 🔥 IMPORTANT FOR WHATSAPP FLOW
    // =========================
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);
export default User;