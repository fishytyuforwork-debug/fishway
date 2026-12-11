import path from "node:path";
import { defineConfig } from "vitest/config";

// 測試只需要路徑別名，唔使 React／Tailwind plugin
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
    },
  },
  test: {
    include: ["client/src/**/*.test.ts"],
    environment: "node",
  },
});
