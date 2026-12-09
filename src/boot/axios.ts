import axios from "axios";

/**
 * Shared Axios instance for the Sanctum SPA API.
 * Kept under `src/boot/` so existing `@/boot/axios` imports stay stable;
 * no Quasar boot hook is required (Composition API imports `api` directly).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8097",
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest"
  }
});

export { api };
