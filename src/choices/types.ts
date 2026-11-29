import type { Flags } from "../args.js";
import type { Preset } from "../options.js";
import type { Settings } from "../settings.js";

// What every resolver after the preset needs
export interface Picked {
  flags: Flags;
  preset: Preset;
  previous?: Settings;
}
