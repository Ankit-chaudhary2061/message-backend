import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    phoneNumber: {
      type: String,
      unique: true,
      sparse: true,
      default: undefined,
    },

    phoneSuffix: {
      type: String,
      default: undefined,
    },

    email: {
      type: String,
      unique: true,
      sparse: true,
      default: undefined,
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
  data: {
    type: String,
    default: null,
  },
  mimeType: {
    type: String,
    default: null,
  },
  fileName: {
    type: String,
    default: null,
  },
  url: {
    type: String,
    default: null,
  },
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

    emailOtp: {
      type: String,
      default: null,
    },

    emailOtpExpires: {
      type: Date,
      default: null,
    },

    phoneOtp: {
      type: String,
      default: null,
    },

    phoneOtpExpires: {
      type: Date,
      default: null,
    },

    isProfileComplete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("User", userSchema);