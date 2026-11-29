import { ENV, type ModuleSystem, UNIT_TESTS } from "../options.js";
import { fail, oneOf } from "../ui.js";
import type { NestMajor } from "../versions.js";
import type { RunnerInfo } from "./testing.js";
import type { Picked } from "./types.js";

// Reject bad flag and saved combinations now, before any further prompt
export function checkCompat(
  { flags, previous }: Picked,
  nest: NestMajor,
  moduleSystem: ModuleSystem,
  runners: RunnerInfo,
): void {
  const unitTests = flags["unit-tests"]
    ? oneOf("unit-tests", flags["unit-tests"], UNIT_TESTS)
    : previous?.unitTests;
  if (unitTests && unitTests !== "none" && !runners.isAvailable(unitTests)) {
    fail(
      `${unitTests} is not available for Nest ${nest} with ${moduleSystem}.`,
    );
  }

  const env = flags.env ? oneOf("env", flags.env, ENV) : previous?.env;
  if (env === "arktype" && moduleSystem !== "esm") {
    fail(
      "ArkType is ESM only. Use --module-system esm or choose another library.",
    );
  }
}
