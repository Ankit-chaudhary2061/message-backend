import express from "express";
import ChatController from "../controller/chat/chat-controller";
import multer from "multer";
import storage, { upload } from "../middlerware/cloudinary-midlleware";
import { authMiddleware } from "../middlerware/auth-middleware";

const router = express.Router();


router.post(
  "/send-message",
  (req, res, next) => {
    console.log("✅ Route reached");
    next();
  },
  upload.single("file"),
  (req, res, next) => {
    console.log("✅ Upload finished");
    next();
  },
  authMiddleware(),
  (req, res, next) => {
    console.log("✅ Auth finished");
    next();
  },
  ChatController.sendMessage
);
router.get("/conversations", authMiddleware(), ChatController.getConversation);
router.get("/conversations/:conversationId/messages", authMiddleware(), ChatController.getMessages);
router.put("/messages/:messageId", authMiddleware(), ChatController.editMessage);
router.delete("/messages/:messageId", authMiddleware(), ChatController.deleteMessage);
router.put("/messages/read", authMiddleware(), ChatController.markasRead);
router.delete("/conversations/:conversationId", authMiddleware(), ChatController.deleteConversation);
router.patch(
  "/messages/:messageId/reaction",
  authMiddleware(),
  ChatController.addReaction
);
export default router;