import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // "server-only" yalnızca Next derlemesinde anlamlıdır.
      "server-only": fileURLToPath(new URL("./tests/bos.ts", import.meta.url)),
    },
  },
});
