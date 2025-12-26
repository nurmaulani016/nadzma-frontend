import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Konfigurasi Vite dengan proxy ke backend
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:5000"
    }
  }
});
