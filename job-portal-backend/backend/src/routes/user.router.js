import express from "express";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { upload, useUploadFolder } from "../middlewares/upload.middleware.js";
import {
  register,
  verifyRegistrationOtp,
  verifyPasswordOtp,
  resendOtp,
  login,
  logout,
  refreshToken,
  updateProfile,
  getProfile,
  forgotPassword,
  resetPassword,
  deleteAccount,
} from "../controllers/user.controller.js";

const router = express.Router();

router.route("/register").post(register);

router.post("/verify-otp", verifyRegistrationOtp);

router.route("/login").post(login);

router.route("/refresh").post(refreshToken);

router.post("/forgot-password", forgotPassword);

router.post("/verify-password-otp", verifyPasswordOtp);

router.post("/reset-password", resetPassword);

router.post("/resend-otp", resendOtp);

router.route("/profile/update").post(
  isAuthenticated,
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "coverPhoto", maxCount: 1 },
    { name: "resume", maxCount: 1 },
  ]),
  updateProfile
);

router.route("/logout").post(isAuthenticated, logout);

router.route("/delete").delete(isAuthenticated, deleteAccount);

router.route("/myprofile").get(isAuthenticated, getProfile);

export default router;
