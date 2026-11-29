import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import {
  CODE_QUALITY,
  type CodeQuality,
  E2E,
  type E2e,
  ENV,
  type Env,
  MODULE_SYSTEMS,
  type ModuleSystem,
  RUNNERS,
  type Runner,
  UNIT_TESTS,
  type UnitTests,
} from "./options.js";

export interface Settings {
  moduleSystem: ModuleSystem;
  codeQuality: CodeQuality;
  unitTests: UnitTests;
  e2e: E2e;
  e2eRunner?: Runner;
  env: Env;
  agentFiles: boolean;
}

const FILE = path.join(homedir(), ".nestkit", "settings.json");

const isOneOf = <T extends string>(
  list: readonly T[],
  value: unknown,
): value is T => list.some((item) => item === value);

// Undefined when nothing is saved or the file is unreadable or out of date
export function loadSettings(): Settings | undefined {
  try {
    const {
      moduleSystem,
      codeQuality,
      unitTests,
      e2e,
      e2eRunner,
      env,
      agentFiles,
    } = JSON.parse(readFileSync(FILE, "utf8"));
    if (
      isOneOf(MODULE_SYSTEMS, moduleSystem) &&
      isOneOf(CODE_QUALITY, codeQuality) &&
      isOneOf(UNIT_TESTS, unitTests) &&
      isOneOf(E2E, e2e) &&
      (e2eRunner === undefined || isOneOf(RUNNERS, e2eRunner)) &&
      isOneOf(ENV, env)
    ) {
      return {
        moduleSystem,
        codeQuality,
        unitTests,
        e2e,
        e2eRunner,
        env,
        agentFiles: agentFiles === true,
      };
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function saveSettings(settings: Settings): boolean {
  try {
    mkdirSync(path.dirname(FILE), { recursive: true });
    writeFileSync(FILE, `${JSON.stringify(settings, null, 2)}\n`);
    return true;
  } catch {
    return false;
  }
}

export const describeSettings = (s: Settings): string =>
  [
    s.moduleSystem,
    s.codeQuality,
    s.unitTests,
    s.e2e,
    s.env,
    s.agentFiles ? "agent files" : "none",
  ]
    .filter((value) => value !== "none")
    .join(", ");
