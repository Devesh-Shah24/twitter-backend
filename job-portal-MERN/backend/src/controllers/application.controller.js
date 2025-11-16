import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { cloudinary } from "../middlewares/upload.middleware.js"; 

export const applyForJob = asyncHandler(async (req, res) => {
  const { jobId, coverLetter } = req.body;

  if (!jobId) throw new ApiError(400, "Job ID is required");

  const job = await Job.findById(jobId);
  if (!job) throw new ApiError(404, "Job not found.");

  if (req.user.role !== "seeker")
    throw new ApiError(403, "Only seekers can apply to jobs.");

  // Prevent duplicate application
  const existing = await Application.findOne({
    job: jobId,
    applicant: req.user._id,
  });
  if (existing) throw new ApiError(400, "You already applied to this job.");

  let resumeUrl = "";

  // Upload resume if file provided
  if (req.file) {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "job_portal/resumes",
    });
    resumeUrl = result.secure_url;
  }

  const application = await Application.create({
    job: jobId,
    applicant: req.user._id,
    coverLetter,
    resumeUrl,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, application, "Job applied successfully."));
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .populate("job", "title location status")
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalApplications: applications.length,
        applications,
      },
      "Your applications fetched successfully."
    )
  );
});

// 🟢 3. Get All Applications for a Job (Recruiter)
export const getJobApplications = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new ApiError(404, "Job not found.");

  // Only the recruiter who created this job can view applications
  if (job.userID.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to view applications for this job.");
  }

  const applications = await Application.find({ job: req.params.jobId })
    .populate("applicant", "fullname email phoneNumber")
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalApplications: applications.length,
        applications,
      },
      "Applications fetched successfully for this job."
    )
  );
});

// 🟢 4. Recruiter updates application status
export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["pending", "accepted", "rejected"].includes(status))
    throw new ApiError(400, "Invalid status.");

  const application = await Application.findById(req.params.id).populate("job");
  if (!application) throw new ApiError(404, "Application not found.");

  // Only recruiter who owns the job can update
  if (application.job.userID.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this application.");
  }

  application.status = status;
  await application.save();

  return res
    .status(200)
    .json(new ApiResponse(200, application, "Application status updated successfully."));
});

// 🟢 5. Delete My Application (Jobseeker)
export const deleteMyApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw new ApiError(404, "Application not found.");

  if (application.applicant.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to delete this application.");
  }

  await Application.findByIdAndDelete(req.params.id);

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Application deleted successfully."));
});

// 🟢 6. Admin - Get all applications
export const adminGetAllApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find()
    .populate("job", "title location")
    .populate("applicant", "fullname email")
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(
      200,
      { totalApplications: applications.length, applications },
      "All applications fetched successfully."
    )
  );
});
