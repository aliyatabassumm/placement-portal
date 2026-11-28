import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Tell the server which portal this page belongs to, based on the address
api.interceptors.request.use((config) => {
  const portal = window.location.pathname.split("/")[1];
  if (["student", "admin", "hr"].includes(portal)) {
    config.headers["X-Portal"] = portal;
  }
  return config;
});

export default api;