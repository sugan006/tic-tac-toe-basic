import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative paths, so the build works at sugan006.github.io/tic-tac-toe-basic/
  base: "./",
  test: {
    environment: "node",
  },
});
