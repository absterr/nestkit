# AGENTS.md

Also read [CONTRIBUTING.md](CONTRIBUTING.md) before making changes.

## Project

nestkit is a standalone CLI that scaffolds NestJS projects where the user picks the stack, in the spirit of `create-next-app`. Package: `@absterr/nestkit`. Binary: `nestkit`. Docs site: https://docs-nestkit.vercel.app

- TypeScript, ESM (`"type": "module"`), Node `>=22.12`.
- Generated projects are TypeScript only and keep `@nestjs/cli`.
- Only `dist` and `templates` ship to npm.

## Commands

```bash
bun run build            # tsc
bun run check            # biome check
bun run check:fix        # biome check --write
bun run check:templates  # needs a fresh build first
bun run test             # vitest run
bun run test:watch       # vitest
```

Tests live in `tests/` (Vitest, `*.spec.ts`) and cover the availability rules, overlay selection and settings storage. Prompts and generated projects are not covered, so also scaffold a project by hand to verify changes (see CONTRIBUTING.md).

## Layout

```
src/
  cli.ts            entry only: parse args, dispatch new/create
  args.ts           parseArgs options and USAGE
  ui.ts             fail, ensure, oneOf, decide
  new.ts            the flow, in prompt order
  options.ts        constants and types only
  rules.ts          availability and recommended rules
  overlays.ts       overlaysFor, NESTED_OVERLAYS
  settings.ts       ~/.nestkit/settings.json
  versions.ts       Nest majors and ranges
  package-managers.ts
  choices/          one resolver per choice (flag, then preset/saved, then prompt)
  scaffold/         file generation, package.json edits, install, git
templates/          overlays, see CONTRIBUTING.md
scripts/            check-templates.mjs
tests/              Vitest specs
vitest.config.ts    limits Vitest to tests/
```

## Behavior freeze

The docs site describes current CLI behavior. Do not change these without updating the docs and calling it out in the commit:

- Flag names, prompt order, preset rules.
- `~/.nestkit/settings.json` and its fields.
- The availability matrix (which runners and libraries are offered).
- The `create` alias for `new`.

## Gotchas

- Any template dependency with an install script must be added to `BUILD_SCRIPT_PACKAGES` in `src/scaffold/package-json.ts`.
- Every new field passed to `overlaysFor` must also be passed in `scripts/check-templates.mjs`.
- Nest-owned packages use `"*"` in template `package.json` files. Their real ranges live in `RANGES` in `src/versions.ts`.
- The `process.stdin.isTTY` branches in `src/choices/` are deliberate. Do not "fix" them as part of a refactor.

## Response style

- Be concise. Expand only when asked.
- Do NOT use em dashes. Use commas, periods, or parentheses.
- Do not narrate your reasoning. Output the final answer only.
- If unsure about intent or requirements, ask a clarifying question instead of guessing, even if it costs a turn.
- Do not state something as true unless verified (docs, files, config). If a claim turns out to be wrong, correct it plainly and move on.

## Safety and access

- Never call external APIs or network endpoints unless explicitly told to.
- Do not touch files outside the repo.
- Never run destructive commands against paths outside the working tree.
- Never execute shell commands that include unsanitized user input.
- Never use `sudo`. If root is needed, ask a human.

## Token and context awareness

Before a large task (multi-file refactor, long generation, extensive research), give a rough heads-up if it looks context-heavy, so the decision to proceed, split, or start fresh is the human's. Flag it when in doubt.

## Code principles

- Check the documentation of the installed version before using a package or API.
- Follow the standard conventions of the library or framework in use.
- Write the least code that achieves the goal. No abstractions, helpers, or handlers before they are needed.
- Optimize for fewer lines of thought, not fewer lines of code. If that takes a bit more code, do not compromise on quality.
- Comment only non-obvious logic. Use docstrings only when complexity warrants them.

## Commit messages

- Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `<type>[optional scope]: <description>`
- **The title line (type, scope, description) must stay under 50 characters.**
- **Default to the title line only.** Add a body only when the title cannot carry the necessary context.
- Use `feat` for features and `fix` for bug fixes. `build`, `chore`, `ci`, `docs`, `style`, `refactor`, `perf` and `test` are also allowed.
- Keep the description short, lowercase, and in the imperative mood (e.g. `fix: correct array parsing with multiple spaces`).
- Add an optional scope in parentheses, e.g. `feat(parser): add ability to parse arrays`.
- When a body is needed, keep it as short as possible and wrap it at 72 characters per line (a limit, not a target).
- For breaking changes, add `!` before the colon (e.g. `feat!:`) and/or a `BREAKING CHANGE:` footer.
- Footers (e.g. `Refs:`) go one blank line after the body, or after the description if there is no body.
- Do NOT mix unrelated changes (e.g. a feature and a fix) in one commit. Split them unless they are tightly coupled.
