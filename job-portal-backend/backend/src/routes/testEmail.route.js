// src/routes/testEmail.routes.js
import express from "express";
import { sendEmail } from "../utils/sendEmail.js";

const router = express.Router();

router.post("/test-email", async (req, res) => {
  try {
    const { to } = req.body;

    await sendEmail({
      to,
      subject: "Test Email from Job Portal",
      html: `<h2>Hello 👋</h2><p>This is a test email from your Node.js backend!</p>`,
    });

    res
      .status(200)
      .json({ success: true, message: " Email sent successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
