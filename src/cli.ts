#!/usr/bin/env node
import { parseCli, USAGE } from "./args.js";
import { runNew } from "./new.js";

const { positionals, values } = parseCli();
const [command, dirArg] = positionals;

if (command !== "new" && command !== "create") {
  console.error(USAGE);
  process.exit(1);
}

await runNew(values, dirArg);
