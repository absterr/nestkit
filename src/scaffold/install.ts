import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import type { PackageManager } from "../package-managers.js";

export function install(pm: PackageManager, cwd: string): boolean {
  const result = spawnSync(pm, ["install"], {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  return result.status === 0;
}

export function pnpmMajor(cwd: string): number {
  const result = spawnSync("pnpm", ["--version"], {
    cwd,
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  return Number.parseInt(result.stdout, 10);
}

const git = (cwd: string, ...args: string[]) =>
  spawnSync("git", args, { cwd, stdio: "ignore" }).status === 0;

export function gitInstalled(): boolean {
  return git(process.cwd(), "--version");
}

// The target may not exist yet, so check from its nearest existing parent
export function insideGitRepo(target: string): boolean {
  let dir = target;
  while (!existsSync(dir)) dir = path.dirname(dir);
  return git(dir, "rev-parse", "--is-inside-work-tree");
}

export function initGit(cwd: string): boolean {
  return git(cwd, "init");
}
