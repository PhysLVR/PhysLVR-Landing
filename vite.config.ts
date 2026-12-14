import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { localCmsPlugin } from "./vite-plugin-local-cms";

export default defineConfig({
  plugins: [react(), localCmsPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: false,
  },
});
