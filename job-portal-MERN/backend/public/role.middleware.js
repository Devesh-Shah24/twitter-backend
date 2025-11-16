import { ApiError } from "../utils/ApiError.js";

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Unauthorized: User not logged in");
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, `Access denied for role: ${req.user.role}`);
    }

    next();
  };
};
