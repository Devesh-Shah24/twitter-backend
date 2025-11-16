import nodemailer from "nodemailer";
import { ApiError } from "./ApiError.js";

export const sendEmail = async ({ to, subject, html }) => {
  if (!to) throw new ApiError(400, "Recipient email is required");
  if (!subject) throw new ApiError(400, "Email subject is required");

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER_EMAIL,
        pass: process.env.SMTP_USER_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    await transporter.sendMail({
      from: `"${process.env.EMAIL_NAME}" <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    });

  } catch (err) {
    console.error("Email send failed:", err);
    throw new ApiError(500, "Failed to send email");
  }
};
