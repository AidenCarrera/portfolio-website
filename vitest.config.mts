import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    // Next resolves this marker package itself; it is not in node_modules.
    alias: { "server-only": "next/dist/compiled/server-only/empty.js" },
  },
  test: {
    include: ["src/**/*.test.ts"],
    mockReset: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
