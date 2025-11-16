import mongoose from "mongoose";

const pendingUserSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phoneNumber: { type: String, required: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["seeker", "recruiter", "admin"], default: "seeker" },
  otp: { type: String, required: true },
  otpExpiry: { type: Number, required: true,expires: 600 },
}, { timestamps: true });

pendingUserSchema.index({ otpExpiry: 1 }, { expireAfterSeconds: 0 });

export const PendingUser = mongoose.model("PendingUser", pendingUserSchema);
