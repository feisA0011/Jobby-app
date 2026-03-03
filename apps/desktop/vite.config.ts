import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Tauri uses a dev server on a specific port
  server: {
    port: 1420,
    strictPort: true,
  },
  // Prevent Vite from obscuring Rust compile errors
  clearScreen: false,
  envPrefix: ["VITE_", "TAURI_"],
});
