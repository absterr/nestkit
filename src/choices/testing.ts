import * as p from "@clack/prompts";
import {
  E2E,
  type E2e,
  type ModuleSystem,
  RUNNERS,
  type Runner,
  UNIT_TESTS,
  type UnitTests,
} from "../options.js";
import { needsRunner, recommendedRunner, runnersFor } from "../rules.js";
import { ensure, fail, oneOf } from "../ui.js";
import type { NestMajor } from "../versions.js";
import type { Picked } from "./types.js";

const RUNNER_LABELS: Record<Runner, string> = {
  jest: "Jest",
  vitest: "Vitest",
  mocha: "Mocha",
};

const MODULE_LABELS: Record<ModuleSystem, string> = {
  cjs: "CommonJS",
  esm: "ESM",
};

// Runner options and prompt notes for this Nest version and module system
export function runnerInfo(nest: NestMajor, moduleSystem: ModuleSystem) {
  const recommended = recommendedRunner(nest, moduleSystem);
  const options = runnersFor(nest, moduleSystem).map((value) => ({
    value,
    label: RUNNER_LABELS[value],
    hint: value === recommended ? "recommended" : undefined,
  }));
  const isAvailable = (runner: Runner) =>
    options.some((o) => o.value === runner);

  // Runners not offered for this Nest version with the given module system
  const missingFor = (system: ModuleSystem) =>
    RUNNERS.filter((r) => !runnersFor(nest, system).includes(r));

  // e.g. "Jest is not available for Nest 11 with ESM". Undefined when everything is offered.
  const note = (): string | undefined => {
    const missing = missingFor(moduleSystem);
    if (missing.length === 0) return undefined;
    const names = new Intl.ListFormat("en").format(
      missing.map((r) => RUNNER_LABELS[r]),
    );
    // Name the module system only when it changes what is offered
    const sameForBoth = missingFor("cjs").join() === missingFor("esm").join();
    const where = sameForBoth
      ? `Nest ${nest}`
      : `Nest ${nest} with ${MODULE_LABELS[moduleSystem]}`;
    return `${names} ${missing.length === 1 ? "is" : "are"} not available for ${where}`;
  };

  // Puts the note in brackets after a runner prompt's title
  const withNote = (message: string) => {
    const text = note();
    return text ? `${message} (${text})` : message;
  };

  return { recommended, options, isAvailable, withNote };
}

export type RunnerInfo = ReturnType<typeof runnerInfo>;

export async function resolveUnitTests(
  { flags, preset, previous }: Picked,
  runners: RunnerInfo,
): Promise<UnitTests> {
  if (flags["unit-tests"]) {
    return oneOf("unit-tests", flags["unit-tests"], UNIT_TESTS);
  }
  if (preset === "recommended") return runners.recommended;
  if (previous) return previous.unitTests;
  if (preset === "custom" && process.stdin.isTTY) {
    return ensure(
      await p.select<UnitTests>({
        message: runners.withNote("Unit tests"),
        options: [...runners.options, { value: "none", label: "None" }],
      }),
    );
  }
  return "none";
}

export async function resolveE2e({
  flags,
  preset,
  previous,
}: Picked): Promise<E2e> {
  if (flags.e2e) return oneOf("e2e", flags.e2e, E2E);
  if (preset === "recommended") return "supertest";
  if (previous) return previous.e2e;
  if (preset === "custom" && process.stdin.isTTY) {
    return ensure(
      await p.select<E2e>({
        message: "End-to-end tests",
        options: [
          { value: "supertest", label: "Supertest", hint: "HTTP, recommended" },
          { value: "playwright", label: "Playwright" },
          { value: "cypress", label: "Cypress" },
          { value: "selenium", label: "Selenium" },
          { value: "none", label: "None" },
        ],
      }),
    );
  }
  return "none";
}

// Supertest and selenium need a runner: reuse the unit-test one, else ask
export async function resolveE2eRunner(
  { flags, previous }: Picked,
  nest: NestMajor,
  moduleSystem: ModuleSystem,
  e2e: E2e,
  unitTests: UnitTests,
  runners: RunnerInfo,
): Promise<Runner | undefined> {
  if (!needsRunner(e2e)) return undefined;

  const flag = flags["e2e-runner"]
    ? oneOf("e2e-runner", flags["e2e-runner"], RUNNERS)
    : undefined;
  const chosen = flag ?? previous?.e2eRunner;

  if (unitTests !== "none") {
    if (flag && flag !== unitTests) {
      fail(`--e2e-runner ${flag} conflicts with --unit-tests ${unitTests}.`);
    }
    p.log.info(`Using ${unitTests} for e2e tests.`);
    return undefined;
  }
  if (chosen) {
    if (!runners.isAvailable(chosen)) {
      fail(`${chosen} is not available for Nest ${nest} with ${moduleSystem}.`);
    }
    return chosen;
  }
  if (process.stdin.isTTY) {
    return ensure(
      await p.select<Runner>({
        message: runners.withNote("Test runner for e2e tests"),
        options: runners.options,
      }),
    );
  }
  return fail(
    `${e2e} needs a test runner. Pass --e2e-runner ${RUNNERS.join("|")}.`,
  );
}
