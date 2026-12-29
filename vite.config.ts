import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base relativa: o build funciona em qualquer pasta ou domínio (Vercel, Netlify, GitHub Pages)
export default defineConfig({
  base: "./",
  plugins: [react()],
});
