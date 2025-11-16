import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";

//Cloudinary config using .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

//Dynamic storage configuration
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const folder = req.uploadFolder || "job_portal/users";
    return {
      folder,
      public_id: `${Date.now()}-${file.originalname.split(".")[0]}`,
      resource_type: "auto",
      allowed_formats: ["jpg", "jpeg", "png", "pdf"],
    };
  },
});

//Multer instance
export const upload = multer({ storage });

//Middleware to dynamically choose folder before uploading
export const useUploadFolder = (folder) => (req, res, next) => {
  req.uploadFolder = folder;
  next();
};
export { cloudinary };