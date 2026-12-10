import axios from "axios";

// "/api" is forwarded to the backend by the proxy in vite.config.ts
export const API_BASE_URL = "/api";

// Shared axios instance for every API file
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // send/receive the httpOnly auth cookie
});
