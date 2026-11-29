import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { readJson, writeJson } from "./json.js";

// ESM needs explicit extensions on relative imports. Templates are written without them.
export function rewriteRelativeImports(target: string): void {
  for (const rel of readdirSync(target, {
    recursive: true,
    encoding: "utf8",
  })) {
    if (!rel.endsWith(".ts")) continue;
    const file = path.join(target, rel);
    const src = readFileSync(file, "utf8");
    const out = src
      .replace(/(\bfrom\s+")(\.{1,2}\/[^"]+?)(?<!\.js)"/g, '$1$2.js"')
      .replace(/from "supertest\/types"/g, 'from "supertest/types.js"');
    if (out !== src) writeFileSync(file, out);
  }
}

// TypeScript 6 loads only the @types packages listed in `types`
export function addTsconfigTypes(target: string, types: string[]): void {
  const file = path.join(target, "tsconfig.json");
  const tsconfig = readJson(file);
  const current: string[] | undefined = tsconfig.compilerOptions?.types;
  if (!current || types.length === 0) return;
  tsconfig.compilerOptions.types = [...new Set([...current, ...types])];
  writeJson(file, tsconfig);
}
