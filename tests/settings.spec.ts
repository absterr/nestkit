import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

let home: string;

beforeEach(() => {
  home = mkdtempSync(path.join(tmpdir(), "nestkit-settings-"));
});

afterEach(() => {
  rmSync(home, { recursive: true, force: true });
});

async function load() {
  vi.resetModules();
  vi.doMock("node:os", async (importOriginal) => ({
    ...(await importOriginal<typeof import("node:os")>()),
    homedir: () => home,
  }));
  return import("../src/settings.js");
}

function writeSaved(content: string) {
  mkdirSync(path.join(home, ".nestkit"), { recursive: true });
  writeFileSync(path.join(home, ".nestkit", "settings.json"), content);
}

const valid = {
  moduleSystem: "esm",
  codeQuality: "oxlint",
  unitTests: "vitest",
  e2e: "supertest",
  env: "zod",
  agentFiles: true,
} as const;

describe("loadSettings", () => {
  test("returns undefined when nothing is saved", async () => {
    const { loadSettings } = await load();
    expect(loadSettings()).toBeUndefined();
  });

  test("returns undefined for unreadable JSON", async () => {
    writeSaved("not json");
    const { loadSettings } = await load();
    expect(loadSettings()).toBeUndefined();
  });

  test("returns undefined for an out of date value", async () => {
    writeSaved(JSON.stringify({ ...valid, codeQuality: "nope" }));
    const { loadSettings } = await load();
    expect(loadSettings()).toBeUndefined();
  });

  test("a missing agentFiles counts as false", async () => {
    const { agentFiles: _omitted, ...withoutAgentFiles } = valid;
    writeSaved(JSON.stringify(withoutAgentFiles));
    const { loadSettings } = await load();
    expect(loadSettings()?.agentFiles).toBe(false);
  });
});

describe("saveSettings", () => {
  test("round trips through loadSettings", async () => {
    const { loadSettings, saveSettings } = await load();
    expect(saveSettings(valid)).toBe(true);
    expect(loadSettings()).toEqual(valid);
  });
});

describe("describeSettings", () => {
  test("lists the choices and hides none", async () => {
    const { describeSettings } = await load();
    expect(
      describeSettings({
        moduleSystem: "cjs",
        codeQuality: "none",
        unitTests: "jest",
        e2e: "supertest",
        env: "none",
        agentFiles: true,
      }),
    ).toBe("cjs, jest, supertest, agent files");
  });
});
