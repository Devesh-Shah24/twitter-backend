import { Router } from "express";
import { isAuthenticated } from "../src/middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import {
  getAdminDashboard,
  getRecruiterDashboard,
  getSeekerDashboard,
} from "../controllers/dashboard.controller.js";

const router = Router();

// ✅ Role-based routes
router.get("/admin", isAuthenticated, authorizeRoles("admin"), getAdminDashboard);
router.get("/recruiter", isAuthenticated, authorizeRoles("recruiter"), getRecruiterDashboard);
router.get("/seeker", isAuthenticated, authorizeRoles("seeker"), getSeekerDashboard);

export default router;
