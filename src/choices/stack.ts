import * as p from "@clack/prompts";
import {
  CODE_QUALITY,
  type CodeQuality,
  ENV,
  type Env,
  MODULE_SYSTEMS,
  type ModuleSystem,
} from "../options.js";
import { recommendedCodeQuality, recommendedModuleSystem } from "../rules.js";
import { ensure, oneOf } from "../ui.js";
import type { NestMajor } from "../versions.js";
import type { Picked } from "./types.js";

export async function resolveModuleSystem(
  { flags, preset, previous }: Picked,
  nest: NestMajor,
): Promise<ModuleSystem> {
  if (flags["module-system"]) {
    return oneOf("module-system", flags["module-system"], MODULE_SYSTEMS);
  }
  if (preset === "recommended") return recommendedModuleSystem(nest);
  if (previous) return previous.moduleSystem;
  if (!process.stdin.isTTY) return "cjs";
  return ensure(
    await p.select<ModuleSystem>({
      message: "Module system",
      options: [
        {
          value: "cjs",
          label: "CommonJS",
          hint:
            recommendedModuleSystem(nest) === "cjs" ? "recommended" : undefined,
        },
        {
          value: "esm",
          label: "ESM",
          hint:
            recommendedModuleSystem(nest) === "esm"
              ? "recommended"
              : "not officially supported by Nest 11",
        },
      ],
    }),
  );
}

export async function resolveCodeQuality(
  { flags, preset, previous }: Picked,
  nest: NestMajor,
): Promise<CodeQuality> {
  if (flags["code-quality"]) {
    return oneOf("code-quality", flags["code-quality"], CODE_QUALITY);
  }
  if (preset === "recommended") return recommendedCodeQuality(nest);
  if (previous) return previous.codeQuality;
  if (preset === "custom" && process.stdin.isTTY) {
    return ensure(
      await p.select<CodeQuality>({
        message: "Linting and formatting",
        options: [
          { value: "biome", label: "Biome", hint: "lint + format" },
          { value: "eslint", label: "ESLint + Prettier" },
          { value: "oxlint", label: "Oxlint + Prettier" },
          { value: "none", label: "None" },
        ],
      }),
    );
  }
  return "none";
}

export async function resolveEnv(
  { flags, preset, previous }: Picked,
  moduleSystem: ModuleSystem,
): Promise<Env> {
  if (flags.env) return oneOf("env", flags.env, ENV);
  if (previous) return previous.env;
  if (preset !== "custom" || !process.stdin.isTTY) return "none";

  const wantsEnv = ensure(
    await p.confirm({
      message: "Add environment config with validation?",
      initialValue: true,
    }),
  );
  if (!wantsEnv) return "none";

  return ensure(
    await p.select<Env>({
      message:
        moduleSystem === "cjs"
          ? "Validation library (ArkType is not available with CommonJS)"
          : "Validation library",
      options: [
        { value: "joi", label: "Joi" },
        {
          value: "class-validator",
          label: "class-validator",
          hint: "with class-transformer",
        },
        { value: "zod", label: "Zod" },
        { value: "valibot", label: "Valibot" },
        ...(moduleSystem === "esm"
          ? [
              {
                value: "arktype" as const,
                label: "ArkType",
                hint: "ESM-only package",
              },
            ]
          : []),
        {
          value: "vanilla",
          label: "None",
          hint: "plain TypeScript, no library",
        },
      ],
    }),
  );
}

export async function resolveAgentFiles({
  flags,
  preset,
  previous,
}: Picked): Promise<boolean> {
  if (flags["skip-agent-files"]) return false;
  if (flags["agent-files"] || preset === "recommended") return true;
  if (previous) return previous.agentFiles;
  if (preset === "custom" && process.stdin.isTTY) {
    return ensure(
      await p.confirm({
        message: "Add AGENTS.md and CLAUDE.md for coding agents?",
        initialValue: true,
      }),
    );
  }
  return false;
}
