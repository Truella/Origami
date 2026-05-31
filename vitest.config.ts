import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/__tests__/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: [
        "src/lib/**",
        "src/components/**",
        "src/store/**",
        "src/hooks/**",
      ],
      exclude: [
        "src/__tests__/**",
        "src/lib/mockData/**",
      ],
      thresholds: {
        "src/lib/queryEngine/generator.ts": { lines: 90 },
        "src/lib/queryEngine/executor.ts": { lines: 90 },
        "src/lib/queryEngine/validator.ts": { lines: 95 },
        "src/lib/utils/nodeHelpers.ts": { lines: 90 },
        "src/lib/queryEngine/serializer.ts": { lines: 85 },
      },
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});