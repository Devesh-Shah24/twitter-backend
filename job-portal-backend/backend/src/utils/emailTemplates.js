export const emailTemplates = {
  verifyEmail: (verifyUrl, name = "User") => `
  <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
    <table align="center" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:10px;overflow:hidden;">
      <tr style="background:#4F46E5"><td style="padding:18px;text-align:center">
        <img src="${process.env.EMAIL_LOGO || "https://upload.wikimedia.org/wikipedia/commons/a/ab/Logo_TV_2015.png"}" width="120" alt="${process.env.APP_NAME || 'Job Portal'}" />
      </td></tr>
      <tr><td style="padding:40px 30px;text-align:center">
        <h2 style="color:#111827;margin:0 0 10px">Verify your email</h2>
        <p style="color:#6b7280;font-size:16px">Hi ${name}, please verify your email to activate your account.</p>
        <a href="${verifyUrl}" style="display:inline-block;margin-top:20px;background:#4F46E5;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600">Verify Email</a>
        <p style="color:#9ca3af;font-size:13px;margin-top:20px">If you didn't create this account, ignore this email.</p>
      </td></tr>
    </table>
    <p style="text-align:center;color:#9ca3af;font-size:12px;margin-top:16px">&copy; ${new Date().getFullYear()} ${process.env.APP_NAME || "Job Portal"}</p>
  </div>
  `,

  forgotPassword: (resetUrl, name = "User") => `
  <div style="font-family:Arial, sans-serif; background:#f4f6f8; padding:30px;">
    <table align="center" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:10px;overflow:hidden;">
      <tr style="background:#22C55E"><td style="padding:18px;text-align:center">
        <img src="${process.env.EMAIL_LOGO || "https://upload.wikimedia.org/wikipedia/commons/a/ab/Logo_TV_2015.png"}" width="120" alt="${process.env.APP_NAME || 'Job Portal'}" />
      </td></tr>
      <tr><td style="padding:40px 30px;text-align:center">
        <h2 style="color:#111827;margin:0 0 10px">Reset your password</h2>
        <p style="color:#6b7280;font-size:16px">Hi ${name}, click the button below to reset your password. The link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display:inline-block;margin-top:20px;background:#22C55E;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600">Reset Password</a>
        <p style="color:#9ca3af;font-size:13px;margin-top:20px">If you didn't request this, ignore this email.</p>
      </td></tr>
    </table>
    <p style="text-align:center;color:#9ca3af;font-size:12px;margin-top:16px">&copy; ${new Date().getFullYear()} ${process.env.APP_NAME || "Job Portal"}</p>
  </div>
  `,

  restoreAccount: (restoreUrl, name = "User") => `
  <div style="font-family:Arial, sans-serif; background:#f4f6f8; padding:30px;">
    <table align="center" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:10px;overflow:hidden;">
      <tr style="background:#4F46E5"><td style="padding:18px;text-align:center">
        <img src="${process.env.EMAIL_LOGO || "https://upload.wikimedia.org/wikipedia/commons/a/ab/Logo_TV_2015.png"}" width="120" alt="${process.env.APP_NAME || 'Job Portal'}" />
      </td></tr>
      <tr><td style="padding:40px 30px;text-align:center">
        <h2 style="color:#111827;margin:0 0 10px">Restore your account</h2>
        <p style="color:#6b7280;font-size:16px">Hi ${name}, you requested to restore your account. Click below to confirm and reactivate it. This link expires in 7 days.</p>
        <a href="${restoreUrl}" style="display:inline-block;margin-top:20px;background:#4F46E5;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600">Restore Account</a>
      </td></tr>
    </table>
    <p style="text-align:center;color:#9ca3af;font-size:12px;margin-top:16px">&copy; ${new Date().getFullYear()} ${process.env.APP_NAME || "Job Portal"}</p>
  </div>
  `
};
