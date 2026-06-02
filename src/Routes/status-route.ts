import express from "express";
import multer from "multer";
import storage from "../middlerware/cloudinary-midlleware";
import { authMiddleware } from "../middlerware/auth-middleware";
import StatusController from "../controller/status/status-controller";

const router = express.Router();
const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

router.post("/", authMiddleware(), upload.single("file"), StatusController.createStatus);
router.get("/", authMiddleware(), StatusController.getStatuses);
router.get("/:id/view", authMiddleware(), StatusController.viewStatus);
router.delete("/:id", authMiddleware(), StatusController.deleteStatus);

export default router;
