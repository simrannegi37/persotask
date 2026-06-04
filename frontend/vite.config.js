import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// During development, any request to /api is forwarded to the backend
// running on port 4000. This avoids CORS issues and lets the frontend
// use simple relative URLs like "/api/tasks".
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:4000",
    },
  },
});
