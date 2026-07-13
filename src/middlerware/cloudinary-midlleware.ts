import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import dotenv from "dotenv";
import path from "path";
dotenv.config();

cloudinary.config({
cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "dqswf244s",
  api_key: process.env.CLOUDINARY_API_KEY || "945682592389545",
  api_secret: process.env.CLOUDINARY_API_SECRET || "PNZrfIhi8GyKe-QjcrWU3QuLsw0",
});



const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const isImage = file.mimetype.startsWith("image/");

    return {
      folder: "chat-app",
      resource_type: isImage ? "image" : "video",
      public_id: `${Date.now()}-${path.parse(file.originalname).name}`,
      ...(isImage ? { format: "jpg" } : {}),
    };
  },
});
export const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB
  },
  fileFilter(req, file, cb) {
    const allowed = [
      // Images
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",

      // Videos
      "video/mp4",
      "video/quicktime", // .mov
      "video/x-msvideo", // .avi
      "video/x-matroska", // .mkv
      "video/webm",
    ];

    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only images and videos are allowed."));
    }
  },
});







export const deleteFromCloudinary = async (publicId: string, resourceType: "image" | "video" = "image") => {
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    console.log("Deleted from Cloudinary:", publicId);
  } catch (error) {
    console.error("Error deleting from Cloudinary:", error);
  }
};

export default storage;