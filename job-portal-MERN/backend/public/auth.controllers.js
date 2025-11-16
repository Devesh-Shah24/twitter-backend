import jwt from "jsonwebtoken";
import { User } from "../src/models/user.model.js";
import { ApiError } from "../src/utils/ApiError.js";
// import { ApiResponse } from "../src/utils/apiResponse.js";
import { asyncHandler } from "../src/utils/asyncHandler.js";

// Helper to create and set cookies
const issueTokens = (user, res) => {
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  };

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

// REGISTER
export const register = asyncHandler(async (req, res) => {
  const { fullname, email, phoneNumber, password, role } = req.body;

  if (!fullname || !email || !phoneNumber || !password || !role)
    throw new ApiError(400, "All fields are required");

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new ApiError(409, "Email already registered");

  const user = await User.create({ fullname, email, phoneNumber, password, role });

  const tokens = issueTokens(user, res);

  const data = {
    id: user._id,
    fullname: user.fullname,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
  };

  res.status(201).json(new ApiResponse(201, { user: data, tokens }, "Registration successful"));
});

// LOGIN
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    throw new ApiError(400, "Email and password are required");

  const user = await User.findOne({ email }).select("+password");
  if (!user) throw new ApiError(401, "Invalid email or password");

  const valid = await user.comparePassword(password);
  if (!valid) throw new ApiError(401, "Invalid email or password");

  const tokens = issueTokens(user, res);

  const data = {
    id: user._id,
    fullname: user.fullname,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
  };

  res.status(200).json(new ApiResponse(200, { user: data, tokens }, "Login successful"));
});

// LOGOUT
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.status(200).json(new ApiResponse(200, null, "Logout successful"));
});

// PROFILE
export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  if (!user) throw new ApiError(404, "User not found");

  res.status(200).json(new ApiResponse(200, user, "Profile fetched successfully"));
});

// REFRESH TOKEN
export const refreshAccessToken = asyncHandler(async (req, res) => {
  const token =
    req.cookies?.refreshToken || req.header("Authorization")?.replace("Bearer ", "");

  if (!token) throw new ApiError(401, "No refresh token provided");

  try {
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) throw new ApiError(401, "Invalid refresh token");

    const accessToken = user.generateAccessToken();

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 60 * 1000,
    });

    res
      .status(200)
      .json(new ApiResponse(200, { accessToken }, "Access token refreshed"));
  } catch (error) {
    throw new ApiError(401, "Invalid or expired refresh token");
  }
});
