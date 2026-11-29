import type { overlaysFor } from "../src/overlays.js";

export type Selection = Parameters<typeof overlaysFor>[0];

// Everything off, so a test only states what it cares about
export const selection = (overrides: Partial<Selection> = {}): Selection => ({
  nest: "12",
  moduleSystem: "esm",
  codeQuality: "none",
  unitTests: "none",
  e2e: "none",
  env: "none",
  agentFiles: false,
  ...overrides,
});
