import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const API = axios.create({ baseURL });

// Always attach the latest access token before each request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("access"); // <-- matches auth.ts below
  if (token) {
    (config.headers ||= {}).Authorization = `Bearer ${token}`;
  }
  return config;
});

// Optional manual setter (used on app load)
export function setAuth(token?: string | null) {
  if (token) {
    API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete API.defaults.headers.common["Authorization"];
  }
}
