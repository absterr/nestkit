import { writeFileSync } from "node:fs";
import path from "node:path";
import { type NestMajor, RANGES } from "../versions.js";
import { isObject, type Json, readJson, writeJson } from "./json.js";

const sortKeys = (obj: Json): Json =>
  Object.fromEntries(
    Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)),
  );

const pkgFile = (target: string) => path.join(target, "package.json");

// Objects merge per key, everything else (arrays included) is replaced
export function mergePackageJson(target: string, fragmentPath: string): void {
  const pkg = readJson(pkgFile(target));
  const fragment = readJson(fragmentPath);

  for (const [key, value] of Object.entries(fragment)) {
    pkg[key] = isObject(value) ? { ...pkg[key], ...value } : value;
  }
  for (const key of ["dependencies", "devDependencies"]) {
    if (pkg[key]) pkg[key] = sortKeys(pkg[key]);
  }

  writeJson(pkgFile(target), pkg);
}

// Point the Nest-owned packages at the chosen major
export function targetNestMajor(target: string, nest: NestMajor): void {
  const pkg = readJson(pkgFile(target));
  for (const field of ["dependencies", "devDependencies"]) {
    for (const [name, range] of Object.entries(RANGES[nest])) {
      if (pkg[field]?.[name]) pkg[field][name] = range;
    }
  }
  writeJson(pkgFile(target), pkg);
}

export function enableEsm(target: string): void {
  const pkg = readJson(pkgFile(target));
  pkg.type = "module";
  writeJson(pkgFile(target), pkg);
}

// pnpm 10+ and bun skip dependency install scripts and fail the install unless approved
const BUILD_SCRIPT_PACKAGES = ["@swc/core", "cypress"];

const buildScriptPackages = (pkg: Json) =>
  BUILD_SCRIPT_PACKAGES.filter(
    (name) => pkg.dependencies?.[name] || pkg.devDependencies?.[name],
  );

export function approveBuildScripts(target: string, major: number): void {
  const pkg = readJson(pkgFile(target));
  const needed = buildScriptPackages(pkg);
  if (needed.length === 0) return;

  if (major === 10) {
    pkg.pnpm = { ...pkg.pnpm, onlyBuiltDependencies: needed };
    writeJson(pkgFile(target), pkg);
  } else if (major >= 11) {
    const entries = needed.map((name) => `  "${name}": true`).join("\n");
    writeFileSync(
      path.join(target, "pnpm-workspace.yaml"),
      `allowBuilds:\n${entries}\n`,
    );
  }
}

export function trustBuildScripts(target: string): void {
  const pkg = readJson(pkgFile(target));
  const needed = buildScriptPackages(pkg);
  if (needed.length === 0) return;
  pkg.trustedDependencies = [
    ...new Set([...(pkg.trustedDependencies ?? []), ...needed]),
  ];
  writeJson(pkgFile(target), pkg);
}
