import { sendEmail } from "./sendEmail.js";

export const sendOtpEmail = async (email, otp, subject) => {
  await sendEmail({
    to: email,
    subject,
    html: `
      <h2>${subject}</h2>
      <p>Your OTP code is: <b>${otp}</b></p>
      <p>This OTP is valid for 10 minutes.</p>
      <hr/>
      <p>If you didn’t request this, you can ignore this email.</p>
    `,
  });
};
