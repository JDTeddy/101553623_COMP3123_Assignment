// Turns any Axios error into a short, friendly message. Raw errors and stack traces are never shown.
export function getErrorMessage(error) {
  if (!error.response) {
    if (error.code === "ECONNABORTED") return "The server took too long to respond. Please try again.";
    return "Cannot reach the server. Check your connection and try again.";
  }
  const { status, data } = error.response;
  const serverMessage = typeof data?.message === "string" ? data.message : "";
  const details = Array.isArray(data?.errors) ? data.errors.map((e) => e.message).filter(Boolean) : [];

  switch (status) {
    case 400:
      return details.length ? details.join(". ") : serverMessage || "Please check the information you entered.";
    case 401:
      return serverMessage === "Invalid credentials." ? "Invalid username/email or password." : "Your session has expired. Please log in again.";
    case 403:
      return "You do not have permission to access this employee.";
    case 404:
      return "That employee could not be found.";
    case 409:
      return serverMessage || "That record already exists.";
    case 413:
      return serverMessage || "The image is too large. Maximum size is 2 MB.";
    case 429:
      return "Too many requests. Please wait a few minutes and try again.";
    default:
      return status >= 500 ? "Something went wrong on the server. Please try again later." : "Something went wrong.";
  }
}

// For the Employee pages: 403 / 404 mean "not yours / not found"
export const isNotAvailable = (error) => [403, 404].includes(error.response?.status);

// For the Details and Edit pages: a malformed id (400) is just "not found" to the user
export function getEmployeeLoadMessage(error) {
  if (error.response?.status === 400) return "That employee could not be found.";
  return getErrorMessage(error);
}