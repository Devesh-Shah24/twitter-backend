import { ApiError } from "../utils/ApiError.js";

export const errorMiddleware = (err, req, res, next) => {
  console.error("Error:", err);

  if (err instanceof ApiError) {
    return res.status(err.statusCode || 500).json({
      success: err.success,
      message: err.message,
      data: err.data || null,
      errors: err.errors || [],
    });
  }

  return res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
    data: null,
    errors: [],
  });
};
