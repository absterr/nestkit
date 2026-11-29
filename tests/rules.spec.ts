import { describe, expect, test } from "vitest";
import {
  needsRunner,
  RUNNER_TYPES,
  recommendedCodeQuality,
  recommendedModuleSystem,
  recommendedRunner,
  runnersFor,
} from "../src/rules.js";

describe("runnersFor", () => {
  test("Jest is offered only for Nest 11 with CommonJS", () => {
    expect(runnersFor("11", "cjs")).toEqual(["jest", "vitest", "mocha"]);
    expect(runnersFor("11", "esm")).toEqual(["vitest", "mocha"]);
    expect(runnersFor("12", "cjs")).toEqual(["vitest", "mocha"]);
    expect(runnersFor("12", "esm")).toEqual(["vitest", "mocha"]);
  });
});

describe("recommended choices", () => {
  test("runner", () => {
    expect(recommendedRunner("11", "cjs")).toBe("jest");
    expect(recommendedRunner("11", "esm")).toBe("vitest");
    expect(recommendedRunner("12", "cjs")).toBe("vitest");
    expect(recommendedRunner("12", "esm")).toBe("vitest");
  });

  test("module system follows nest new", () => {
    expect(recommendedModuleSystem("11")).toBe("cjs");
    expect(recommendedModuleSystem("12")).toBe("esm");
  });

  test("code quality follows nest new", () => {
    expect(recommendedCodeQuality("11")).toBe("eslint");
    expect(recommendedCodeQuality("12")).toBe("oxlint");
  });
});

describe("needsRunner", () => {
  test.each([
    ["supertest", true],
    ["selenium", true],
    ["playwright", false],
    ["cypress", false],
    ["none", false],
  ] as const)("%s -> %s", (e2e, expected) => {
    expect(needsRunner(e2e)).toBe(expected);
  });
});

test("every runner has a types entry", () => {
  expect(RUNNER_TYPES).toEqual({
    jest: ["jest"],
    vitest: [],
    mocha: ["mocha"],
  });
});
