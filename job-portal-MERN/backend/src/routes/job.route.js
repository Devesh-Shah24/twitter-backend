import express from "express";
import { 
  isAuthenticated, 
  authorizeRoles 
} from "../middlewares/auth.middleware.js";

import {
  createJob,
  getAllJobs,
  getJobById,
  getMyJobs,
  updateJob,
  deleteJob,
  adminGetAllJobs
} from "../controllers/job.controller.js";

const router = express.Router();

// Public routes
router.get("/feed", getAllJobs);
router.get("/my", isAuthenticated, authorizeRoles("recruiter"), getMyJobs);

// Recruiter routes
router.post("/create", isAuthenticated, authorizeRoles("recruiter"), createJob);

// Admin route
router.get("/admin/all", isAuthenticated, authorizeRoles("admin"), adminGetAllJobs);

router.get("/:id", getJobById);
router.delete("/:id", isAuthenticated, authorizeRoles("recruiter"), deleteJob);
router.put("/update/:id", isAuthenticated, authorizeRoles("recruiter"), updateJob); 

export default router;
