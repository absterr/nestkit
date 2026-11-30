import {
  appendFileSync,
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NESTED_OVERLAYS } from "../overlays.js";
import type { PackageManager } from "../package-managers.js";
import { mergePackageJson } from "./package-json.js";

const TEMPLATES = fileURLToPath(new URL("../../templates", import.meta.url));

const EXEC: Record<PackageManager, string> = {
  npm: "npx",
  pnpm: "pnpm exec",
  yarn: "yarn",
  bun: "bunx",
};

// npm strips .gitignore from published packages, so these ship without the dot
const DOTFILES = ["gitignore", "gitattributes"];

function fill(file: string, tokens: Record<string, string>): void {
  let text = readFileSync(file, "utf8");
  for (const [key, value] of Object.entries(tokens)) {
    text = text.replaceAll(`{{${key}}}`, value);
  }
  writeFileSync(file, text);
}

export function copyBase(
  target: string,
  projectName: string,
  pm: PackageManager,
): void {
  cpSync(path.join(TEMPLATES, "base"), target, { recursive: true });

  for (const name of DOTFILES) {
    renameSync(path.join(target, name), path.join(target, `.${name}`));
  }

  fill(path.join(target, "package.json"), { projectName });
  fill(path.join(target, "README.md"), { pm, exec: EXEC[pm] });
}

// An overlay's own package.json and gitignore are merged, not copied.
// Nested overlays are separate overlays.
function overlayRules(name: string) {
  const dir = path.join(TEMPLATES, name);
  const fragment = path.join(dir, "package.json");
  const ignore = path.join(dir, "gitignore");
  const nested = NESTED_OVERLAYS.map((n) => path.join(TEMPLATES, n)).filter(
    (n) => n.startsWith(dir + path.sep),
  );
  const excluded = (src: string) =>
    src === fragment || src === ignore || nested.includes(src);
  return { dir, fragment, ignore, nested, excluded };
}

// Copies the overlay's files, merges its package.json fragment and appends its gitignore
export function applyOverlay(name: string, target: string): void {
  const { dir, fragment, ignore, excluded } = overlayRules(name);
  cpSync(dir, target, {
    recursive: true,
    filter: (src) => !excluded(src),
  });
  if (existsSync(fragment)) mergePackageJson(target, fragment);
  if (existsSync(ignore)) {
    appendFileSync(
      path.join(target, ".gitignore"),
      readFileSync(ignore, "utf8"),
    );
  }
}

const filesIn = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.join(e.parentPath, e.name));

// Files a scaffold with these overlays creates, without writing anything.
// Leaves out pnpm-workspace.yaml, which depends on the installed pnpm version.
export function plannedFiles(overlays: string[]): string[] {
  const baseDir = path.join(TEMPLATES, "base");
  const files = new Set(
    filesIn(baseDir)
      .map((f) => path.relative(baseDir, f))
      .map((f) => (DOTFILES.includes(f) ? `.${f}` : f)),
  );

  for (const name of overlays) {
    const { dir, nested, excluded } = overlayRules(name);
    for (const file of filesIn(dir)) {
      if (excluded(file)) continue;
      if (nested.some((n) => file.startsWith(n + path.sep))) continue;
      files.add(path.relative(dir, file));
    }
  }
  return [...files].sort();
}
