import axios from "axios";
import { logout } from "@/utils/auth"; // we'll create this

// Same backend setting as lib/api.js (NEXT_PUBLIC_API_BASE_URL in .env.local); without it, the live backend.
const API_ROOT = (process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || "https://awrpmqzwtp.ap-south-1.awsapprunner.com").replace(/\/+$/, "");

const api = axios.create({
  baseURL: `${API_ROOT}/api`,
});

api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 469) {
      logout(); // clear tokens + redirect
    }
    return Promise.reject(error);
  }
);

export default api;
