import axios from "axios";

// All requests go to /api, which Vite forwards to the backend on port 5000
const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export default api;