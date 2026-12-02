// Client-side rules. They match the backend so users get fast feedback,
// but the backend always re-checks everything (it is the source of truth).
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB, same as the backend
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateSignup({ username, email, password }) {
  const errors = {};
  if (!username.trim()) errors.username = "Username is required.";
  else if (!/^[a-zA-Z0-9_]{3,30}$/.test(username.trim())) errors.username = "3-30 characters: letters, numbers and underscores only.";
  if (!email.trim()) errors.email = "Email is required.";
  else if (!EMAIL.test(email.trim())) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Password is required.";
  else if (password.length < 8 || password.length > 72) errors.password = "Password must be 8-72 characters.";
  else if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password))
    errors.password = "Password needs an uppercase letter, a lowercase letter and a number.";
  return errors;
}

export function validateLogin({ identifier, password }) {
  const errors = {};
  if (!identifier.trim()) errors.identifier = "Username or email is required.";
  if (!password) errors.password = "Password is required.";
  return errors;
}

export function validateEmployee(v) {
  const errors = {};
  const text = (field, label, min, max) => {
    const value = v[field].trim();
    if (!value) errors[field] = `${label} is required.`;
    else if (value.length < min || value.length > max) errors[field] = `${label} must be ${min}-${max} characters.`;
  };
  text("first_name", "First name", 1, 50);
  text("last_name", "Last name", 1, 50);
  text("position", "Position", 2, 100);
  text("department", "Department", 2, 100);
  if (!v.email.trim()) errors.email = "Email is required.";
  else if (!EMAIL.test(v.email.trim())) errors.email = "Enter a valid email address.";
  if (v.salary === "" || Number.isNaN(Number(v.salary)) || Number(v.salary) <= 0) errors.salary = "Salary must be a positive number.";
  if (!v.date_of_joining) errors.date_of_joining = "Date of joining is required.";
  return errors;
}

export function validateImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) return "Only JPEG, PNG or WebP images are allowed.";
  if (file.size > MAX_IMAGE_BYTES) return "The image is too large. Maximum size is 2 MB.";
  return "";
}