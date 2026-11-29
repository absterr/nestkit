import {
  appendFileSync,
  cpSync,
  existsSync,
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

  // npm strips .gitignore from published packages, so it ships as "gitignore"
  for (const name of ["gitignore", "gitattributes"]) {
    renameSync(path.join(target, name), path.join(target, `.${name}`));
  }

  fill(path.join(target, "package.json"), { projectName });
  fill(path.join(target, "README.md"), { pm, exec: EXEC[pm] });
}

// Copies the overlay's files, merges its package.json fragment and appends its gitignore
export function applyOverlay(name: string, target: string): void {
  const dir = path.join(TEMPLATES, name);
  const fragment = path.join(dir, "package.json");
  const ignore = path.join(dir, "gitignore");
  const nested = NESTED_OVERLAYS.map((n) => path.join(TEMPLATES, n)).filter(
    (n) => n.startsWith(dir + path.sep),
  );
  cpSync(dir, target, {
    recursive: true,
    filter: (src) =>
      src !== fragment && src !== ignore && !nested.includes(src),
  });
  if (existsSync(fragment)) mergePackageJson(target, fragment);
  if (existsSync(ignore)) {
    appendFileSync(
      path.join(target, ".gitignore"),
      readFileSync(ignore, "utf8"),
    );
  }
}
