import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
    // Never discover tests inside agent worktrees (`.claude/worktrees/*` hold
    // full repo copies); they'd multiply the suite and risk mid-edit flakes.
    exclude: [...configDefaults.exclude, "**/.claude/**"],
  },
});
