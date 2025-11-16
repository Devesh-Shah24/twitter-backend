export const validateEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const validatePassword = (password) => password.length >= 6;

export const validatePhoneNumber = (phone) =>
  /^\+?[0-9]{10,13}$/.test(phone);
