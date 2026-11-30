import { parseArgs } from "node:util";

export const USAGE = [
  "Usage: nestkit new [directory]",
  "[--pm npm|pnpm|yarn|bun]",
  "[--nest-version latest|previous|11|12]",
  "[--preset base|recommended|previous|custom]",
  "[--module-system cjs|esm]",
  "[--code-quality biome|eslint|oxlint|none]",
  "[--unit-tests jest|vitest|mocha|none]",
  "[--e2e supertest|playwright|cypress|selenium|none]",
  "[--e2e-runner jest|vitest|mocha]",
  "[--env joi|class-validator|zod|valibot|arktype|vanilla|none]",
  "[--agent-files|--skip-agent-files]",
  "[--git|--skip-git]",
  "[--skip-install]",
  "[--dry-run]",
].join(" ");

export function parseCli() {
  return parseArgs({
    allowPositionals: true,
    options: {
      pm: { type: "string" },
      "nest-version": { type: "string" },
      "module-system": { type: "string" },
      preset: { type: "string" },
      "code-quality": { type: "string" },
      "unit-tests": { type: "string" },
      e2e: { type: "string" },
      "e2e-runner": { type: "string" },
      env: { type: "string" },
      "agent-files": { type: "boolean" },
      "skip-agent-files": { type: "boolean" },
      git: { type: "boolean" },
      "skip-git": { type: "boolean" },
      "skip-install": { type: "boolean" },
      "dry-run": { type: "boolean" },
    },
  });
}

export type Flags = ReturnType<typeof parseCli>["values"];
