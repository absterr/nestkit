import {
  type CodeQuality,
  type E2e,
  type ModuleSystem,
  RUNNERS,
  type Runner,
} from "./options.js";
import type { NestMajor } from "./versions.js";

export const needsRunner = (e2e: E2e) =>
  e2e === "supertest" || e2e === "selenium";

// Runners that work for a Nest version and module system
export function runnersFor(
  nest: NestMajor,
  moduleSystem: ModuleSystem,
): Runner[] {
  return nest === "11" && moduleSystem === "cjs"
    ? [...RUNNERS]
    : ["vitest", "mocha"];
}

// Runner that gets the "recommended" hint in prompts
export const recommendedRunner = (
  nest: NestMajor,
  moduleSystem: ModuleSystem,
): Runner => (nest === "11" && moduleSystem === "cjs" ? "jest" : "vitest");

// What nest new picks for each Nest version
export const recommendedModuleSystem = (nest: NestMajor): ModuleSystem =>
  nest === "11" ? "cjs" : "esm";
export const recommendedCodeQuality = (nest: NestMajor): CodeQuality =>
  nest === "11" ? "eslint" : "oxlint";

// Packages TypeScript 6 must load for each runner's globals
export const RUNNER_TYPES: Record<Runner, string[]> = {
  jest: ["jest"],
  vitest: [],
  mocha: ["mocha"],
};
