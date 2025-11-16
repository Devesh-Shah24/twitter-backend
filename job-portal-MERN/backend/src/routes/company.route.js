import express from "express";
import {
  isAuthenticated,
  authorizeRoles,
} from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import {
  registerCompany,
  getMyCompanies,
  getCompanyById,
  getCompanyFeed,
  updateCompany,
  getAllCompanies,
  deleteCompany,
} from "../controllers/company.controller.js";

const router = express.Router();

// Public
router.get("/feed", getCompanyFeed);

// Admin
router.get("/all", isAuthenticated, authorizeRoles("admin"), getAllCompanies);

// Recruiter
router.post(
  "/register",
  isAuthenticated,
  authorizeRoles("recruiter"),
  registerCompany
);

router.get("/my", isAuthenticated, authorizeRoles("recruiter"), getMyCompanies);

router.put(
  "/update/:id",
  isAuthenticated,
  authorizeRoles("recruiter"),
  upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  updateCompany
);

router.get("/:id", getCompanyById);

router.delete(
  "/:id",
  isAuthenticated,
  authorizeRoles("recruiter"),
  deleteCompany
);

export default router;
