import { User } from "../models/user.model.js";
import { PendingUser } from "../models/pendingUser.model.js";
import { Company } from "../models/company.model.js";

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { sendEmail } from "../utils/sendEmail.js";
import { generateOtp } from "../utils/generateOtp.js";
import { sendOtpEmail } from "../utils/sendOtpEmail.js";

import { cloudinary } from "../middlewares/upload.middleware.js";

import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Cookie Options
export const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
};

// Issue JWT Tokens
export const issueTokens = (user, res) => {
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 30 * 60 * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return { accessToken, refreshToken };
};

// Register (Send OTP)
export const register = asyncHandler(async (req, res) => {
  const { fullname, email, phoneNumber, password, role } = req.body;
  if (!fullname || !email || !phoneNumber || !password || !role)
    throw new ApiError(400, "All fields are required");

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new ApiError(409, "Email already registered");

  // delete old pending user if exists
  await PendingUser.deleteOne({ email });

  const hashedPassword = await bcrypt.hash(password, 10);
  const otp = generateOtp();
  const otpExpiry = Date.now() + 10 * 60 * 1000; // 10 min

  await PendingUser.create({
    fullname,
    email,
    phoneNumber,
    password: hashedPassword,
    role,
    otp,
    otpExpiry,
  });

  await sendOtpEmail(email, otp, "Verify your email for Job Portal");

  return res
    .status(200)
    .json(
      new ApiResponse(200, { email }, "OTP sent to your email for verification")
    );
});

// Verify Registration OTP(after register)
export const verifyRegistrationOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) throw new ApiError(400, "Email and OTP required");

  const pending = await PendingUser.findOne({ email }).select("+password");
  if (!pending) throw new ApiError(404, "No pending registration found");

  if (pending.otp !== otp || pending.otpExpiry < Date.now())
    throw new ApiError(400, "Invalid or expired OTP");

  // Create verified user now
  const user = new User({
    fullname: pending.fullname,
    email: pending.email,
    phoneNumber: pending.phoneNumber,
    password: pending.password,
    role: pending.role,
    isVerified: true,
  });

  user.$ignoreHash = true;
  await user.save();

  await PendingUser.deleteOne({ email });

  await sendEmail({
    to: user.email,
    subject: "Registration Confirmed",
    html: `<h3>Welcome, ${user.fullname}!</h3>
           <p>Your account has been successfully created.</p>`,
  });

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { user },
        "Account verified and created successfully"
      )
    );
});

//resend otp
export const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, "Email is required");

  const pendingUser = await PendingUser.findOne({ email });
  const user = await User.findOne({ email });

  if (!pendingUser && !user)
    throw new ApiError(404, "No pending registration found");

  const RESEND_OTP_MIN_INTERVAL_MS = 60 * 1000;
  const target = pendingUser || user;

  if (target.otpSentAt) {
    const diff = Date.now() - new Date(target.otpSentAt).getTime();
    if (diff < RESEND_OTP_MIN_INTERVAL_MS) {
      const wait = Math.ceil((RESEND_OTP_MIN_INTERVAL_MS - diff) / 1000);
      throw new ApiError(
        429,
        `Please wait ${wait}s before requesting another OTP`
      );
    }
  }

  const otp = generateOtp();
  target.otp = otp;
  target.otpExpiry = Date.now() + 10 * 60 * 1000;
  target.otpSentAt = new Date();
  await target.save();

  let subject = "Your OTP for Job Portal";
  if (pendingUser) subject = "Verify your email for Job Portal";
  else if (user && !user.isVerified) subject = "Email Verification OTP";
  else subject = "Password Reset OTP";

  await sendOtpEmail(email, otp, subject);

  const context = pendingUser
    ? "registration verification"
    : user && !user.isVerified
    ? "email verification"
    : "password reset";

  return res
    .status(200)
    .json(new ApiResponse(200, { email }, `OTP resent for ${context}`));
});

//login user
export const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role)
    throw new ApiError(400, "Email and password are required");

  const user = await User.findOne({ email }).select("+password");
  if (!user) throw new ApiError(401, "Invalid email or password");

  if (!user.isVerified)
    throw new ApiError(403, "Please verify your email first");

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, "Invalid credentials");

  if (role && role !== user.role)
    throw new ApiError(400, "account not exist with current role");

  const tokens = issueTokens(user, res);

  res
    .status(200)
    .json(new ApiResponse(200, { user, tokens }, "Login successful"));
});

//logout
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");

  res.status(200).json(new ApiResponse(200, null, "Logged out successfully"));
});

// Refresh Token
export const refreshToken = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) throw new ApiError(401, "No refresh token");

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) throw new ApiError(401, "User not found");

    const newAccessToken = user.generateAccessToken();

    res.cookie("accessToken", newAccessToken, {
      ...cookieOptions,
      maxAge: 30 * 60 * 1000,
    });

    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { accessToken: newAccessToken },
          "Access token refreshed"
        )
      );
  } catch (err) {
    console.error("Refresh error:", err.message);
    throw new ApiError(401, "Invalid refresh token");
  }
});

//  Forgot Password (OTP)
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, "Email required");

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, "User not found");

  const otp = generateOtp();
  user.otp = otp;
  user.otpExpiry = Date.now() + 10 * 60 * 1000;
  await user.save();

  await sendOtpEmail(email, otp, "Password Reset OTP");

  res.status(200).json(new ApiResponse(200, null, "OTP sent to your email"));
});

// Verify Password Reset OTP
export const verifyPasswordOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) throw new ApiError(400, "Email and OTP required");

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, "User not found");

  if (user.otp !== otp || user.otpExpiry < Date.now())
    throw new ApiError(400, "Invalid or expired OTP");

  user.otp = null;
  user.otpExpiry = null;
  await user.save();

  res
    .status(200)
    .json(new ApiResponse(200, { email }, "OTP verified, set new password"));
});

// Reset Password
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    throw new ApiError(400, "Email and new password required");

  const user = await User.findOne({ email }).select("+password");
  if (!user) throw new ApiError(404, "User not found");

  user.password = password;
  await user.save();

  await sendEmail({
    to: user.email,
    subject: "Your password has been changed",
    html: `<p>Hi ${user.fullname},</p>
           <p>Your password was successfully updated. If you didn’t do this, please reset immediately.</p>`,
  });

  res
    .status(200)
    .json(new ApiResponse(200, null, "Password reset successfully"));
});

//get user profile
export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password").populate({
    path: "profile.company",
    select: "name logo industry location status",
  });

  if (!user) throw new ApiError(404, "User not found");

  res.status(200).json(new ApiResponse(200, user, "Profile fetched"));
});

// update user profile
export const updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user?._id || req.userId;
  if (!userId) throw new ApiError(401, "Unauthorized");

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const { fullname, email, phoneNumber, role, bio, skills, profile } = req.body;
  const updatedFields = {};
  const auditChanges = [];

  // Helper to track changes
  const trackChange = (field, oldVal, newVal) => {
    if (oldVal !== newVal) {
      auditChanges.push(`${field}: "${oldVal || "null"}" → "${newVal}"`);
    }
  };

  // any field that user sent, even if same as before
  if (fullname) {
    trackChange("fullname", user.fullname, fullname);
    user.fullname = fullname;
    updatedFields.fullname = fullname;
  }

  if (email) {
    trackChange("email", user.email, email);
    user.email = email;
    updatedFields.email = email;
  }

  if (phoneNumber) {
    trackChange("phoneNumber", user.phoneNumber, phoneNumber);
    user.phoneNumber = phoneNumber;
    updatedFields.phoneNumber = phoneNumber;
  }

  if (role) {
    trackChange("role", user.role, role);
    user.role = role;
    updatedFields.role = role;
  }

  if (!user.profile) user.profile = {};

  if (bio) {
    trackChange("bio", user.profile.bio, bio);
    user.profile.bio = bio;
    updatedFields.bio = bio;
  }

  if (skills) {
    const newSkills = Array.isArray(skills)
      ? skills
      : skills.split(",").map((s) => s.trim());
    trackChange(
      "skills",
      JSON.stringify(user.profile.skills),
      JSON.stringify(newSkills)
    );
    user.profile.skills = newSkills;
    updatedFields.skills = newSkills;
  }

  if (profile && profile.company) {
    const company = await Company.findById(profile.company);

    if (!company) throw new ApiError(400, "Company not found");
    trackChange(
      "company",
      user.profile.company?.toString(),
      company._id.toString()
    );

    user.profile.company = company._id;
    updatedFields.company = company.name || company._id;
  }

  // File uploads (with auto delete)
  if (req.files) {
    //Delete previous Cloudinary file
    const deleteOldFile = async (fileUrl) => {
      if (!fileUrl) return;
      try {
        const publicId = fileUrl.split("/").slice(-1)[0].split(".")[0];
        await cloudinary.uploader.destroy(`job_portal/users/${publicId}`);
      } catch (err) {
        console.error("Cloudinary delete failed:", err.message);
      }
    };

    // Profile Photo
    if (req.files.profilePhoto?.[0]) {
      trackChange(
        "profilePhoto",
        user.profile.profilePhoto,
        req.files.profilePhoto[0].path
      );

      await deleteOldFile(user.profile.profilePhoto);

      user.profile.profilePhoto = req.files.profilePhoto[0].path;
      updatedFields.profilePhoto = user.profile.profilePhoto;
    }

    // Cover Photo
    if (req.files.coverPhoto?.[0]) {
      trackChange(
        "coverPhoto",
        user.profile.coverPhoto,
        req.files.coverPhoto[0].path
      );
      await deleteOldFile(user.profile.coverPhoto);

      user.profile.coverPhoto = req.files.coverPhoto[0].path;
      updatedFields.coverPhoto = user.profile.coverPhoto;
    }

    // Resume
    if (req.files.resume?.[0]) {
      trackChange("resume", user.profile.resume, req.files.resume[0].path);

      await deleteOldFile(user.profile.resume);

      user.profile.resume = req.files.resume[0].path;
      user.profile.resumeOriginalName = req.files.resume[0].originalname || "";
      updatedFields.resume = {
        path: user.profile.resume,
        originalName: user.profile.resumeOriginalName,
      };
    }
  }

  //Save user
  await user.save();

  // add log entry
  if (auditChanges.length > 0) {
    user.auditLogs.push({
      action: "update-profile",
      details: `Updated fields: ${auditChanges.join(", ")}`,
    });
    await user.save();
  }

  const responseData = {
    updatedFields,
    user: {
      id: user._id,
      fullname: user.fullname,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      profile: user.profile,
    },
  };

  return res
    .status(200)
    .json(new ApiResponse(200, responseData, "Profile updated successfully"));
});

//deluser profile(db+cloudinary)
export const deleteAccount = asyncHandler(async (req, res) => {
  const userId = req.user?._id || req.userId;
  if (!userId) throw new ApiError(401, "Unauthorized");

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const deleteCloudinaryFile = async (fileUrl) => {
    if (!fileUrl) return;
    try {
      const fileName = fileUrl.split("/").pop();
      const publicId = fileName.split(".")[0];
      await cloudinary.uploader.destroy(`job_portal/users/${publicId}`);
    } catch (err) {
      console.warn("Cloudinary delete failed:", err.message);
    }
  };

  // --- Step 1: Delete all user files ---
  await deleteCloudinaryFile(user.profile?.profilePhoto);
  await deleteCloudinaryFile(user.profile?.coverPhoto);
  await deleteCloudinaryFile(user.profile?.resume);

  // --- Step 2: Delete user’s entire folder (ignore errors safely) ---
  try {
    await cloudinary.api.delete_resources_by_prefix(
      `job_portal/users/${userId}`
    );
    await cloudinary.api.delete_folder(`job_portal/users/${userId}`);
    console.log(`🗑️ Cloudinary folder deleted for user ${userId}`);
  } catch (err) {
    console.warn("⚠️ Cloudinary folder cleanup failed:", err.message);
  }

  // --- Step 3: Add audit log before deletion ---
  try {
    user.auditLogs.push({
      action: "delete-account",
      details: "User permanently deleted their account",
    });
    await user.save();
  } catch (err) {
    console.warn(
      "⚠️ Could not save audit log (expected before delete):",
      err.message
    );
  }

  // --- Step 4: Delete from MongoDB ---
  await User.findByIdAndDelete(userId);

  // --- Step 5: Clear cookies ---
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Account deleted successfully"));
});
