import { Router } from "express";
import {
  register,
  login,
  logout,
  getProfile,
  refreshAccessToken,
} from "./auth.controllers.js";
import { isAuthenticated } from "../src/middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

// Public
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshAccessToken);

// Protected
router.get("/profile", isAuthenticated, getProfile);
router.post("/logout", isAuthenticated, logout);

// Only recruiter & admin can access
router.get(
  "/admin-only",
  isAuthenticated,
  authorizeRoles("admin", "recruiter"),
  (req, res) => {
    res.json({ success: true, message: "Admin/Recruiter Access Granted" });
  }
);

export default router;
