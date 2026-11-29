import { readFileSync, writeFileSync } from "node:fs";

// biome-ignore lint/suspicious/noExplicitAny: package.json and tsconfig are untyped
export type Json = Record<string, any>;

export const isObject = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export const readJson = (file: string): Json =>
  JSON.parse(readFileSync(file, "utf8"));

export const writeJson = (file: string, data: Json): void =>
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
