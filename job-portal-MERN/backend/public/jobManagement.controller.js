import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { Job } from "../models/job.model.js";

// 🧾 Get all jobs (Admin sees all, Recruiter sees their own)
export const getManageJobs = asyncHandler(async (req, res) => {
  const { role, _id: userId } = req.user;

  let jobs;

  if (role === "admin") {
    jobs = await Job.find().populate("recruiter", "fullname email");
  } else {
    jobs = await Job.find({ recruiter: userId });
  }

  res.status(200).json(
    new ApiResponse(200, { total: jobs.length, jobs }, "Manage jobs data fetched successfully")
  );
});

// ✏️ Update a job (only recruiter who created it or admin)
export const updateJob = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role, _id: userId } = req.user;

  const job = await Job.findById(id);
  if (!job) return res.status(404).json(new ApiResponse(404, null, "Job not found"));

  if (role !== "admin" && job.recruiter.toString() !== userId.toString()) {
    return res.status(403).json(new ApiResponse(403, null, "Unauthorized to update this job"));
  }

  Object.assign(job, req.body);
  await job.save();

  res.status(200).json(new ApiResponse(200, job, "Job updated successfully"));
});

// 🗑️ Delete a job (only recruiter who created it or admin)
export const deleteJob = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role, _id: userId } = req.user;

  const job = await Job.findById(id);
  if (!job) return res.status(404).json(new ApiResponse(404, null, "Job not found"));

  if (role !== "admin" && job.recruiter.toString() !== userId.toString()) {
    return res.status(403).json(new ApiResponse(403, null, "Unauthorized to delete this job"));
  }

  await job.deleteOne();
  res.status(200).json(new ApiResponse(200, null, "Job deleted successfully"));
});
