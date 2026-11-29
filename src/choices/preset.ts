import * as p from "@clack/prompts";
import type { Flags } from "../args.js";
import { PRESETS, type Preset } from "../options.js";
import { describeSettings, type Settings } from "../settings.js";
import { ensure, fail, oneOf } from "../ui.js";

export async function resolvePreset(
  flags: Flags,
  saved: Settings | undefined,
): Promise<Preset> {
  if (flags.preset) return oneOf("preset", flags.preset, PRESETS);
  if (flags["code-quality"] || flags["unit-tests"] || flags.e2e || flags.env) {
    return "custom";
  }
  if (!process.stdin.isTTY) return "base";
  return ensure(
    await p.select<Preset>({
      message: "Preset",
      options: [
        { value: "base", label: "Base", hint: "plain NestJS, no extras" },
        {
          value: "recommended",
          label: "Recommended",
          hint: "NestJS defaults for this version",
        },
        ...(saved
          ? [
              {
                value: "previous" as const,
                label: "Previous",
                hint: describeSettings(saved),
              },
            ]
          : []),
        { value: "custom", label: "Custom", hint: "choose your tools" },
      ],
    }),
  );
}

export function resolvePrevious(
  preset: Preset,
  saved: Settings | undefined,
): Settings | undefined {
  if (preset !== "previous") return undefined;
  return (
    saved ??
    fail("No previous settings found. Use the custom preset once to save them.")
  );
}
