// src/services/api.js
import axios from "axios";

// Ambil URL backend dari environment variable
// Pastikan di root folder ada file .env dengan:

const API_URL =
  import.meta.env.VITE_API_URL || "https://budgeting-nadzma.up.railway.app";

// Buat instance axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Optional: intercept request untuk log (debug)
api.interceptors.request.use((config) => {
  console.log("Request:", config.method.toUpperCase(), config.url);
  return config;
});

// Optional: intercept response untuk log
api.interceptors.response.use(
  (response) => {
    console.log("Response:", response.status, response.data);
    return response;
  },
  (error) => {
    console.error("API Error:", error);
    return Promise.reject(error);
  }
);

export default api;
