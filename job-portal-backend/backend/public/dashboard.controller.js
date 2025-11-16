import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Job } from "../models/job.model.js";
import { Application } from "../models/application.model.js";
import { User } from "../models/user.model.js";

// 🎯 Seeker Dashboard
export const getSeekerDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const appliedJobs = await Application.find({ applicant: userId })
    .populate("job", "title company location")
    .sort({ createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, {
      role: "seeker",
      totalApplications: appliedJobs.length,
      appliedJobs,
    }, "Seeker dashboard data fetched successfully")
  );
});

// 💼 Recruiter Dashboard
export const getRecruiterDashboard = asyncHandler(async (req, res) => {
  const recruiterId = req.user._id;

  const jobsPosted = await Job.find({ recruiter: recruiterId }).sort({ createdAt: -1 });
  const jobIds = jobsPosted.map(job => job._id);

  const totalApplications = await Application.countDocuments({ job: { $in: jobIds } });

  res.status(200).json(
    new ApiResponse(200, {
      role: "recruiter",
      totalJobs: jobsPosted.length,
      totalApplications,
      jobsPosted,
    }, "Recruiter dashboard data fetched successfully")
  );
});

// 👑 Admin Dashboard
export const getAdminDashboard = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalJobs = await Job.countDocuments();
  const totalApplications = await Application.countDocuments();

  res.status(200).json(
    new ApiResponse(200, {
      role: "admin",
      totalUsers,
      totalJobs,
      totalApplications,
    }, "Admin dashboard data fetched successfully")
  );
});
