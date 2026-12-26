import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // The same "@/..." shortcut that tsconfig.json gives the app.
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
