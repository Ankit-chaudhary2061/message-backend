import express,{Router} from "express";
import AuthController from "../controller/auth/auth-controller";    
import multer from "multer";
import storage from "../middlerware/cloudinary-midlleware";
import { authMiddleware } from "../middlerware/auth-middleware";
import { Request, Response } from "express";
import {upload} from "../middlerware/photo-video-middleware"


const router: Router = express.Router();
router.get("/me", authMiddleware(), AuthController.fetchMe);
router.post("/send-otp", AuthController.sendOTP);
router.post("/verify-otp", AuthController.verifyOTP);
router.patch(
  "/update-profile",
  authMiddleware(),

  (req, res, next) => {
    upload.single("profileImage")(
      req,
      res,
      (err: any) => {
        if (err) {
          console.error("MULTER ERROR:");
          console.dir(err, { depth: null });

          return res.status(500).json({
            success: false,
            message: err.message || "Upload failed",
            error: err,
          });
        }

        console.log("Upload passed");
        console.log("BODY:", req.body);
        console.log("FILE:", req.file);

        next();
      }
    );
  },

  AuthController.updateProfile
);

router.get("/me", authMiddleware(), AuthController.me);
router.post("/logout", authMiddleware(), AuthController.logout);
router.get(
  "/check-auth",
  authMiddleware(),
  AuthController.checkAuthenticate
); 
router.get("/users", authMiddleware(), AuthController.getAllUsers);
/* ---------------- EMAIL OTP RESEND ---------------- */
router.post("/resend-email-otp",authMiddleware(), AuthController.reSendOtp);

/* ---------------- PHONE OTP RESEND (TWILIO) ---------------- */
router.post("/resend-phone-otp",authMiddleware() ,AuthController.resendPhoneOtp);

export default router;