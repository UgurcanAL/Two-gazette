import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
      // "server-only" paketi yalnızca Next.js derlemesinde anlamlıdır.
      "server-only": fileURLToPath(new URL("./test/bos.ts", import.meta.url)),
    },
  },
  test: { include: ["test/**/*.test.ts"] },
});
