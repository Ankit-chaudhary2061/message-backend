import crypto from "crypto";
import * as bcrypt from "bcrypt";
import { otpVerificationHtml, sendMail } from "./mail-utills";


export const createOtp = (length = 6): string => {

  let emailOtp = "";

  for (let i = 0; i < length; i++) {
    emailOtp += crypto.randomInt(0, 10);
  }

  return emailOtp;
};


export const resend_otp = async(user:any)=>{

  try {
     console.log("=================================");
    console.log("RESEND OTP API CALLED");
    console.log("=================================");
const newOtp = createOtp()
const newOtpHash = await bcrypt.hash(newOtp.toString(), 10)
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
user.emaiOtp= newOtpHash
 user.emailOtpExpires=otpExpiry
  console.log("NEW OTP:", newOtp);
    console.log("HASHED OTP:", newOtpHash);
    console.log("OTP EXPIRY:", otpExpiry);
     await user.save();
await sendMail({
   to: user.email,
  subject: `Your OTP Code - ${newOtp}`,
  html: otpVerificationHtml(user, newOtp),

})
 console.log("OTP EMAIL SENT SUCCESSFULLY");
    console.log("=================================");

    return {
      success: true,
      otp: newOtp, // remove in production
    };
  } catch (error :any) {
     console.error("RESEND OTP ERROR:", error);

    return {
      success: false,
      message: error.message,
    };
  }

}