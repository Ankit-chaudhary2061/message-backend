import express from "express";
import multer from "multer";
import { upload } from "../middlerware/photo-video-middleware";
import { authMiddleware } from "../middlerware/auth-middleware";
import StatusController from "../controller/status/status-controller";

const router = express.Router();

router.post(
  "/",
  authMiddleware(),
  upload.single("file"),
  StatusController.createStatus
);




router.get("/", authMiddleware(), StatusController.getStatuses);
router.get("/:id/view", authMiddleware(), StatusController.viewStatus);
router.delete("/:id", authMiddleware(), StatusController.deleteStatus);

export default router;
