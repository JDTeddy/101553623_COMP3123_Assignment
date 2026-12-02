import axios from "axios";

export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");
export const TOKEN_KEY = "token";

const client = axios.create({ baseURL: `${API_URL}/api/v1`, timeout: 15000 });

// Request interceptor: attach "Authorization: Bearer <jwt>" when a token is stored
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: a 401 on a protected call means the token is missing, invalid or expired
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isAuthCall = url.includes("/user/login") || url.includes("/user/signup");
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("auth:expired")); // AuthContext redirects to /login
    }
    return Promise.reject(error);
  }
);

// "/uploads/abc.png" from the backend -> full URL for an <img> tag
export const imageUrl = (path) => (path ? `${API_URL}${path}` : "");

export default client;