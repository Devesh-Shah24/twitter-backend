import express from "express";
import {
  applyForJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  deleteMyApplication,
  adminGetAllApplications,
} from "../controllers/application.controller.js";
import {
  isAuthenticated,
  authorizeRoles,
} from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js"; // For resume upload

const router = express.Router();

router.get(
  "/admin/all",
  isAuthenticated,
  authorizeRoles("admin"),
  adminGetAllApplications
);
router.post(
  "/apply",
  isAuthenticated,
  authorizeRoles("seeker"),
  upload.single("resume"),
  applyForJob
);
router.get("/my", isAuthenticated, authorizeRoles("seeker"), getMyApplications);
router.delete(
  "/:id",
  isAuthenticated,
  authorizeRoles("seeker"),
  deleteMyApplication
);

// 🟢 Recruiter routes
router.get(
  "/job/:jobId",
  isAuthenticated,
  authorizeRoles("recruiter"),
  getJobApplications
);

router.put(
  "/status/:id",
  isAuthenticated,
  authorizeRoles("recruiter"),
  updateApplicationStatus
);

export default router;
