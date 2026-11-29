import { overlaysFor } from "../overlays.js";
import type { PackageManager } from "../package-managers.js";
import { RUNNER_TYPES } from "../rules.js";
import { addTsconfigTypes, rewriteRelativeImports } from "./esm.js";
import { applyOverlay, copyBase } from "./files.js";
import { pnpmMajor } from "./install.js";
import {
  approveBuildScripts,
  enableEsm,
  targetNestMajor,
  trustBuildScripts,
} from "./package-json.js";

type Selection = Parameters<typeof overlaysFor>[0];

// Writes the project files. No prompts, no install, no git
export function scaffoldProject(
  target: string,
  projectName: string,
  pm: PackageManager,
  s: Selection,
): void {
  copyBase(target, projectName, pm);
  for (const overlay of overlaysFor(s)) applyOverlay(overlay, target);

  const runner = s.unitTests !== "none" ? s.unitTests : s.e2eRunner;
  if (runner) addTsconfigTypes(target, RUNNER_TYPES[runner]);
  targetNestMajor(target, s.nest);
  if (pm === "pnpm") approveBuildScripts(target, pnpmMajor(target));
  if (pm === "bun") trustBuildScripts(target);
  if (s.moduleSystem === "esm") {
    enableEsm(target);
    rewriteRelativeImports(target);
  }
}
