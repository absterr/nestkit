import { describe, expect, test } from "vitest";
import { overlaysFor } from "../src/overlays.js";
import { selection } from "./selection.js";

describe("overlaysFor", () => {
  test("nothing selected gives only the version overlay", () => {
    expect(overlaysFor(selection())).toEqual(["versions/12"]);
  });

  test("recommended on Nest 11", () => {
    expect(
      overlaysFor(
        selection({
          nest: "11",
          moduleSystem: "cjs",
          codeQuality: "eslint",
          unitTests: "jest",
          e2e: "supertest",
          agentFiles: true,
        }),
      ),
    ).toEqual([
      "versions/11",
      "code-quality/prettier",
      "code-quality/eslint",
      "test-runners/common",
      "test-runners/jest",
      "test-runners/jest/eslint-jest",
      "unit-tests/common",
      "unit-tests/jest",
      "e2e-tests/supertest",
      "e2e-tests/supertest/jest-supertest",
      "e2e-tests/runner-configs/jest",
      "agent-files/common",
      "agent-files/11",
    ]);
  });

  test("recommended on Nest 12", () => {
    expect(
      overlaysFor(
        selection({
          codeQuality: "oxlint",
          unitTests: "vitest",
          e2e: "supertest",
          agentFiles: true,
        }),
      ),
    ).toEqual([
      "versions/12",
      "code-quality/prettier",
      "code-quality/oxlint",
      "test-runners/common",
      "test-runners/vitest",
      "unit-tests/common",
      "unit-tests/vitest",
      "e2e-tests/supertest",
      "e2e-tests/supertest/vitest-supertest",
      "e2e-tests/runner-configs/vitest",
      "agent-files/common",
      "agent-files/12",
    ]);
  });

  test("Mocha uses per module system folders", () => {
    expect(
      overlaysFor(
        selection({
          codeQuality: "biome",
          unitTests: "mocha",
          e2e: "supertest",
        }),
      ),
    ).toEqual([
      "versions/12",
      "code-quality/biome",
      "test-runners/common",
      "test-runners/mocha",
      "unit-tests/common",
      "unit-tests/mocha",
      "unit-tests/mocha/esm-mocha",
      "e2e-tests/supertest",
      "e2e-tests/supertest/mocha-supertest",
      "e2e-tests/runner-configs/mocha/esm-mocha",
    ]);
  });

  test("Selenium without unit tests uses the e2e runner", () => {
    expect(
      overlaysFor(selection({ e2e: "selenium", e2eRunner: "vitest" })),
    ).toEqual([
      "versions/12",
      "test-runners/common",
      "test-runners/vitest",
      "e2e-tests/e2e-scripts",
      "e2e-tests/selenium",
      "e2e-tests/selenium/vitest-selenium",
      "e2e-tests/runner-configs/vitest",
    ]);
  });

  test("Supertest without any runner adds no e2e overlays", () => {
    expect(overlaysFor(selection({ e2e: "supertest" }))).toEqual([
      "versions/12",
    ]);
  });

  test("Playwright and Cypress need no runner", () => {
    expect(overlaysFor(selection({ e2e: "playwright" }))).toEqual([
      "versions/12",
      "e2e-tests/e2e-scripts",
      "e2e-tests/playwright",
    ]);
    expect(overlaysFor(selection({ e2e: "cypress" }))).toEqual([
      "versions/12",
      "e2e-tests/e2e-scripts",
      "e2e-tests/cypress",
    ]);
  });

  test("env library comes after the common env overlay", () => {
    expect(overlaysFor(selection({ env: "zod" }))).toEqual([
      "versions/12",
      "environment/common",
      "environment/zod",
    ]);
  });
});
