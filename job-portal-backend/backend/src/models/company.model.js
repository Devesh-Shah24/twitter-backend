import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      required: [true, "Company description is required"],
      minlength: [20, "Description should be at least 20 characters"],
    },
    location: {
      type: String,
      required: [true, "Company location is required"],
    },
    website: {
      type: String,
      required: true,
    },
    industry: {
      type: String,
      default: "Other",
    },
    logo: {
      type: String,
      default: "",
    },
    coverImage: {
      type: String,
      default: "",
    },
    size: {
      type: String,
      default: "1-10",
    },
    foundedYear: { type: Number },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export const Company = mongoose.model("Company", companySchema);
