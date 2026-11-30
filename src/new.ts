import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import * as p from "@clack/prompts";
import type { Flags } from "./args.js";
import { checkCompat } from "./choices/compat.js";
import { resolvePreset, resolvePrevious } from "./choices/preset.js";
import {
  resolveAgentFiles,
  resolveCodeQuality,
  resolveEnv,
  resolveModuleSystem,
} from "./choices/stack.js";
import {
  resolveE2e,
  resolveE2eRunner,
  resolveUnitTests,
  runnerInfo,
} from "./choices/testing.js";
import { overlaysFor } from "./overlays.js";
import {
  detectInstalled,
  invokedBy,
  type PackageManager,
} from "./package-managers.js";
import { plannedFiles } from "./scaffold/files.js";
import { scaffoldProject } from "./scaffold/generate.js";
import {
  gitInstalled,
  initGit,
  insideGitRepo,
  install,
} from "./scaffold/install.js";
import {
  describeSettings,
  loadSettings,
  type Settings,
  saveSettings,
} from "./settings.js";
import { decide, ensure, fail } from "./ui.js";
import { resolveNest } from "./versions.js";

async function resolvePackageManager(
  requested: string | undefined,
): Promise<PackageManager> {
  const installed = await detectInstalled();
  if (installed.length === 0) fail("No supported package manager found.");

  if (requested) {
    const match = installed.find((name) => name === requested);
    if (!match) {
      fail(
        `"${requested}" is not installed. Available: ${installed.join(", ")}`,
      );
    }
    return match;
  }
  if (installed.length === 1) return installed[0];

  const invoked = invokedBy();
  return ensure(
    await p.select({
      message: "Package manager",
      options: installed.map((value) => ({ value, label: value })),
      initialValue:
        invoked && installed.includes(invoked) ? invoked : installed[0],
    }),
  );
}

export async function runNew(
  flags: Flags,
  dirArg: string | undefined,
): Promise<void> {
  p.intro("nestkit");

  const nestSpec = flags["nest-version"] ?? "latest";
  const nest = resolveNest(nestSpec);
  if (!nest) {
    fail(
      `Unsupported --nest-version "${nestSpec}". Use: latest, previous, 11, 12`,
    );
  }
  p.log.info(`NestJS ${nest}${flags["nest-version"] ? "" : " (latest)"}`);

  const pm = await resolvePackageManager(flags.pm);

  const dir =
    dirArg ??
    ensure(
      await p.text({
        message: "Project name",
        placeholder: "my-app",
        validate: (v) => (v?.trim() ? undefined : "Required"),
      }),
    );
  const target = path.resolve(dir.trim());
  if (existsSync(target) && readdirSync(target).length > 0) {
    fail(`${target} is not empty.`);
  }

  const saved = loadSettings();
  const preset = await resolvePreset(flags, saved);
  const previous = resolvePrevious(preset, saved);
  const picked = { flags, preset, previous };

  const moduleSystem = await resolveModuleSystem(picked, nest);
  const runners = runnerInfo(nest, moduleSystem);
  checkCompat(picked, nest, moduleSystem, runners);

  const codeQuality = await resolveCodeQuality(picked, nest);
  const unitTests = await resolveUnitTests(picked, runners);
  const e2e = await resolveE2e(picked);
  const e2eRunner = await resolveE2eRunner(
    picked,
    nest,
    moduleSystem,
    e2e,
    unitTests,
    runners,
  );
  const env = await resolveEnv(picked, moduleSystem);
  const agentFiles = await resolveAgentFiles(picked);

  const selection = {
    nest,
    moduleSystem,
    codeQuality,
    unitTests,
    e2e,
    e2eRunner,
    env,
    agentFiles,
  };

  if (flags["dry-run"]) {
    const files = plannedFiles(overlaysFor(selection));
    p.log.info(
      [
        `Target: ${target}`,
        `NestJS ${nest}, ${pm}`,
        `Choices: ${describeSettings(selection)}`,
        "",
        `Files (${files.length}):`,
        ...files.map((f) => `  ${f}`),
      ].join("\n"),
    );
    p.outro("Dry run, nothing was written.");
    return;
  }

  const hasGit = gitInstalled();
  if (!hasGit && !flags["skip-git"]) {
    p.log.warn("git not found, skipping repository setup.");
  }
  const useGit =
    hasGit &&
    !insideGitRepo(target) &&
    (await decide(
      flags.git,
      flags["skip-git"],
      "Initialize a git repository?",
    ));
  const useInstall = !flags["skip-install"];

  const projectName = path.basename(target).toLowerCase().replace(/\s+/g, "-");
  scaffoldProject(target, projectName, pm, selection);

  if (preset === "custom") {
    const settings: Settings = {
      moduleSystem,
      codeQuality,
      unitTests,
      e2e,
      e2eRunner,
      env,
      agentFiles,
    };
    if (!saveSettings(settings)) {
      p.log.warn("Could not save settings for next time.");
    }
  }

  if (useInstall) {
    p.log.step(`Installing dependencies with ${pm}`);
    if (!install(pm, target))
      p.log.warn(`${pm} install failed, run it manually.`);
  }
  if (useGit && !initGit(target)) {
    p.log.warn("Could not initialize a git repository.");
  }

  const relative = path.relative(process.cwd(), target);
  const steps = [
    relative && `cd ${relative}`,
    !useInstall && `${pm} install`,
    `${pm} run start:dev`,
  ].filter(Boolean);
  p.outro(`Done. Next:\n  ${steps.join("\n  ")}`);
}
