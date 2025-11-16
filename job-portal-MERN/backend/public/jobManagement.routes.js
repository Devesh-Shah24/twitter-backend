import { Router } from "express";
import { isAuthenticated } from "../src/middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import {
  getManageJobs,
  updateJob,
  deleteJob,
} from "../controllers/jobManagement.controller.js";

const router = Router();

router.get(
  "/manage",
  isAuthenticated,
  authorizeRoles("recruiter", "admin"),
  getManageJobs
);

router.put(
  "/update/:id",
  isAuthenticated,
  authorizeRoles("recruiter", "admin"),
  updateJob
);

router.delete(
  "/delete/:id",
  isAuthenticated,
  authorizeRoles("recruiter", "admin"),
  deleteJob
);

export default router;
