import express from "express";
import ChatController from "../controller/chat/chat-controller";
import multer from "multer";
import storage from "../middlerware/cloudinary-midlleware";
import { authMiddleware } from "../middlerware/auth-middleware";

const router = express.Router();
const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, 
  },
});

router.post("/messages", upload.single("file"),authMiddleware, ChatController.sendMessage);
router.get("/conversations", authMiddleware, ChatController.getConversation);
router.get("/conversations/:conversationId/messages", authMiddleware, ChatController.getMessages);
router.put("/messages/:messageId", authMiddleware, ChatController.editMessage);
router.delete("/messages/:messageId", authMiddleware, ChatController.deleteMessage);
router.put("/messages/read", authMiddleware, ChatController.markasRead);
router.delete("/conversations/:conversationId", authMiddleware, ChatController.deleteConversation);

export default router;