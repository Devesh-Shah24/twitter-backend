import { Company } from "../models/company.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";

export const registerCompany = asyncHandler(async (req, res) => {
  const { name, description, website, location, industry, size, foundedYear } =
    req.body;

  if (!name || !description || !website || !location)
    throw new ApiError(400, "Required fields are missing.");

  // Prevent duplicate registration
  const existing = await Company.findOne({ name });
  if (existing)
    throw new ApiError(409, "Company with this name already exists.");

  const company = new Company({
    name,
    description,
    website,
    location,
    industry,
    size,
    foundedYear,
    userId: req.user._id,
  });

  if (req.files) {
    if (req.files.logo?.[0]) company.logo = req.files.logo[0].path;
    if (req.files.coverImage?.[0])
      company.coverImage = req.files.coverImage[0].path;
  }

  await company.save();

  return res
    .status(201)
    .json(new ApiResponse(201, company, "Company registered successfully."));
});

export const getMyCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find({
    userId: req.user._id,
  });
  if (!companies) throw new ApiError(404, "no company not found,");

  const companyCount = companies.length;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalCompanies: companyCount,
        companies,
      },
      "Company fetched successfully."
    )
  );
});

export const getCompanyById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const company = await Company.findById(id);

  if (!company) throw new ApiError(404, "company not found.");

  res
    .status(200)
    .json(new ApiResponse(200, company, "company fatched successfully"));
});

export const getCompanyFeed = asyncHandler(async (req, res) => {
  const companies = await Company.find()
    .select("name logo industry location website size description")
    .sort({ createdAt: -1 })
    .limit(20);

  const companyCount = companies.length;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalCompanies: companyCount,
        companies,
      },
      "Public company feed loaded."
    )
  );
});

export const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) throw new ApiError(404, "Company not found.");

  if (company.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this company.");
  }

  const {
    name,
    description,
    website,
    location,
    industry,
    size,
    foundedYear,
  } = req.body;

  if (name) company.name = name;
  if (description) company.description = description;
  if (website) company.website = website;
  if (location) company.location = location;
  if (industry) company.industry = industry;
  if (size) company.size = size;
  if (foundedYear) company.foundedYear = foundedYear;

  const deleteOldFile = async (url) => {
    if (!url) return;
    try {
      const parts = url.split("/");
      const fileName = parts[parts.length - 1];
      const publicId = fileName.split(".")[0];
      await cloudinary.uploader.destroy(`job_portal/companies/${publicId}`);
    } catch (err) {
      console.warn("Cloudinary delete failed:", err.message);
    }
  };

  if (req.files?.logo?.[0]) {
    await deleteOldFile(company.logo);
    company.logo = req.files.logo[0].path;
  }

  if (req.files?.coverImage?.[0]) {
    await deleteOldFile(company.coverImage);
    company.coverImage = req.files.coverImage[0].path;
  }

  await company.save();

  return res
    .status(200)
    .json(new ApiResponse(200, company, "Company updated successfully."));
});

export const getAllCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find().populate(
    "userId",
    "fullname email role"
  );
  res
    .status(200)
    .json(
      new ApiResponse(200, companies, "All companies fetched successfully.")
    );
});

export const deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) throw new ApiError(404, "Company not found.");

  if (company.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to delete this company.");
  }

  const deleteCloudinaryFile = async (url) => {
    if (!url) return;
    try {
      const parts = url.split("/");
      const fileName = parts[parts.length - 1];
      const publicId = fileName.split(".")[0];
      await cloudinary.uploader.destroy(`job_portal/companies/${publicId}`);
    } catch (err) {
      console.warn("Cloudinary delete failed:", err.message);
    }
  };

  await deleteCloudinaryFile(company.logo);
  await deleteCloudinaryFile(company.coverImage);

  await Company.findByIdAndDelete(company._id);

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Company deleted successfully."));
});

