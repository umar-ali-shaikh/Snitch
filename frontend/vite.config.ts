import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Backend port comes from frontend/.env (VITE_BACKEND_PORT). Falls back to 5000.
  const { VITE_BACKEND_PORT = "5000" } = loadEnv(mode, ".");

  return {
    plugins: [react(), tailwindcss()],
    server: {
      // Dev only: requests to /api are forwarded to the Express backend,
      // so the browser sees one origin and CORS does not come into play.
      proxy: {
        "/api": {
          target: `http://localhost:${VITE_BACKEND_PORT}`,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
