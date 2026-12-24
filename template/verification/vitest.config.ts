import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({
  root: fileURLToPath(new URL("..", import.meta.url)),
  esbuild: { jsx: "automatic" },
  resolve: { alias: { "@floot/ai": fileURLToPath(new URL("./floot-ai.mock.ts", import.meta.url)) } },
  test: { include: ["verification/*.test.{ts,tsx}", "helpers/accessSecurity.spec.tsx", "helpers/wineCatalog.spec.tsx", "helpers/telegramPolicy.spec.tsx", "helpers/summarizeCellar.spec.tsx"], environment: "node", globals: true,
    fileParallelism: false, maxWorkers: 1, minWorkers: 1, testTimeout: 30000, hookTimeout: 30000,
    setupFiles: [fileURLToPath(new URL("./setup-tests.ts", import.meta.url))] },
});
