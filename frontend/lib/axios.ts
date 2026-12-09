import axios from "axios";
import { getAuthToken, getSessionKey } from "@/store/session";

// In production NEXT_PUBLIC_API_URL (set in Vercel) points at the Render API,
// e.g. https://ecom-gems-api.onrender.com/api. The localhost fallback is
// only for local development.
const rawApiUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:8001/api");

export const API_BASE_URL = rawApiUrl.replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    config.headers["X-Session-Key"] = getSessionKey();
    const token = getAuthToken();
    if (token) {
      config.headers["Authorization"] = `Token ${token}`;
    }
  }
  return config;
});
