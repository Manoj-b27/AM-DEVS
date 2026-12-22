
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },

  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "three-core",
              test: /node_modules[\\/]three[\\/]/,
              priority: 30,
              maxSize: 450_000,
            },
            {
              name: "react-three-fiber",
              test: /node_modules[\\/]@react-three[\\/]fiber[\\/]/,
              priority: 25,
              maxSize: 350_000,
            },
            {
              name: "drei",
              test: /node_modules[\\/]@react-three[\\/]drei[\\/]/,
              priority: 24,
              maxSize: 350_000,
            },
            {
              name: "motion",
              test: /node_modules[\\/]motion[\\/]/,
              priority: 15,
            },
            {
              name: "icons",
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
