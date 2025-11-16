import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";

export const isAuthenticated = asyncHandler(async (req, res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");
  if (!token) throw new ApiError(401, "Unauthorized: No token provided");

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user || user.deletedAt)
      throw new ApiError(401, "Invalid token or user not found");
    req.user = user;
    next();
  } catch (err) {
    throw new ApiError(401, "Invalid or expired token");
  }
});

export const authorizeRoles =
  (...allowed) =>
  (req, res, next) => {
    if (!req.user) throw new ApiError(401, "Unauthorized");
    if (!allowed.includes(req.user.role))
      throw new ApiError(403, "Forbidden: Insufficient role");
    next();
  };

export const auditLog = (action, detailsGenerator) =>
  asyncHandler(async (req, res, next) => {
    try {
      const details =
        typeof detailsGenerator === "function"
          ? detailsGenerator(req)
          : detailsGenerator;
      if (req.user) {
        req.user.auditLogs.push({ action, details });
        await req.user.save();
      }
      next();
    } catch (err) {
      console.error("Audit log failed:", err);
      next();
    }
  });

export const useUploadFolder = (folder) => (req, res, next) => {
  if (req.user?._id) {
    req.uploadFolder = `${folder}/${req.user._id}`;
  } else {
    req.uploadFolder = folder;
  }
  next();
};
