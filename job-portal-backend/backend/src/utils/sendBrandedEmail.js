// src/utils/sendBrandedEmail.js
import { sendEmail } from "./sendEmail.js";
import { emailTemplates } from "./emailTemplates.js";

const subjects = {
  verifyEmail: "Verify your Job Portal account",
  forgotPassword: "Reset your Job Portal password",
  restoreAccount: "Restore your Job Portal account"
};

export const sendBrandedEmail = async (type, to, url, opts = {}) => {
  if (!subjects[type]) throw new Error("Invalid email template type");
  const name = opts.name || "User";
  const html = {
    verifyEmail: emailTemplates.verifyEmail(url, name),
    forgotPassword: emailTemplates.forgotPassword(url, name),
    restoreAccount: emailTemplates.restoreAccount(url, name)
  }[type];

  await sendEmail({ to, subject: subjects[type], html });
  return true;
};
