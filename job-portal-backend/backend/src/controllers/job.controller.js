import { Job } from "../models/job.model.js";
import { Company } from "../models/company.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createJob = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    requirements,
    employmentType,
    salary,
    location,
    jobType,
    position,
  } = req.body;

  if (!title || !description || !salary || !location || !jobType || !position) {
    throw new ApiError(400, "All required fields must be provided.");
  }

  if (req.user.role !== "recruiter") {
    throw new ApiError(403, "Only recruiters can create job posts.");
  }

  const job = await Job.create({
    title,
    description,
    requirements,
    employmentType,
    salary,
    location,
    jobType,
    position,
    userID: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, job, "Job created successfully."));
});

export const getAllJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ status: "open" })
    .populate("userID", "fullname email")
    .sort({ createdAt: -1 });
  const totalJobs = jobs.length;
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { totalJobs, jobs },
        "All open jobs fetched successfully."
      )
    );
});

export const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate("userID", "fullname email");

  if (!job) throw new ApiError(404, "Job not found.");

  return res
    .status(200)
    .json(new ApiResponse(200, job, "Job details fetched successfully."));
});

export const getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ userID: req.user._id })
    .populate("userID", "fullname email")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { totalJobs: jobs.length, jobs },
        "Your jobs fetched successfully."
      )
    );
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, "Job not found.");

  if (job.userID.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this job.");
  }

  const updateFields = [
    "title",
    "description",
    "requirements",
    "employmentType",
    "salary",
    "location",
    "jobType",
    "position",
    "status",
  ];

  updateFields.forEach((field) => {
    if (req.body[field] !== undefined) job[field] = req.body[field];
  });

  await job.save();

  return res
    .status(200)
    .json(new ApiResponse(200, job, "Job updated successfully."));
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, "Job not found.");

  if (job.userID.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to delete this job.");
  }

  await Job.findByIdAndDelete(req.params.id); 

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Job permanently deleted from database."));
});

export const adminGetAllJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find()
    .populate("userID", "fullname email")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        jobs,
        "All jobs (including closed/drafts) fetched successfully."
      )
    );
});
