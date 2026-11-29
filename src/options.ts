export const PRESETS = ["base", "recommended", "previous", "custom"] as const;
export type Preset = (typeof PRESETS)[number];

export const MODULE_SYSTEMS = ["cjs", "esm"] as const;
export type ModuleSystem = (typeof MODULE_SYSTEMS)[number];

export const CODE_QUALITY = ["biome", "eslint", "oxlint", "none"] as const;
export type CodeQuality = (typeof CODE_QUALITY)[number];

export const RUNNERS = ["jest", "vitest", "mocha"] as const;
export type Runner = (typeof RUNNERS)[number];

export const UNIT_TESTS = [...RUNNERS, "none"] as const;
export type UnitTests = (typeof UNIT_TESTS)[number];

export const E2E = [
  "supertest",
  "playwright",
  "cypress",
  "selenium",
  "none",
] as const;
export type E2e = (typeof E2E)[number];

export const ENV = [
  "joi",
  "class-validator",
  "zod",
  "valibot",
  "arktype",
  "vanilla",
  "none",
] as const;
export type Env = (typeof ENV)[number];
