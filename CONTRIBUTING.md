# Contributing

Thanks for helping with nestkit. Please also read [AGENTS.md](AGENTS.md) if you use a coding agent.

## Setup

Requirements: Node.js 22.12 or later, and [Bun](https://bun.sh) for the scripts.

```bash
git clone https://github.com/absterr/nestkit.git
cd nestkit
bun install
bun run build
```

| Script                    | What it does                                |
| ------------------------- | ------------------------------------------- |
| `bun run build`           | Compile `src/` to `dist/` with `tsc`        |
| `bun run dev`             | `tsc --watch`                               |
| `bun run check`           | Lint, format check and import order (Biome) |
| `bun run check:fix`       | Same, with fixes applied                    |
| `bun run test`            | Run the Vitest suite                        |
| `bun run test:watch`      | Run Vitest in watch mode                    |
| `bun run check:templates` | Verify the templates (run `build` first)    |

`templates/` is excluded from Biome. Its files are scaffold output with their own formatting.

## Trying your changes

`bun run test` covers the availability rules, overlay selection and settings storage. It does not cover prompts or generated projects, so also scaffold one and look at the result:

```bash
bun run build
cd "$(mktemp -d)"
node /path/to/nestkit/dist/cli.js new demo --skip-git --skip-install \
  --nest-version 12 --module-system esm --unit-tests vitest --e2e supertest
```

For changes that touch templates or dependencies, also install the generated project and run its `build`, `test` and `test:e2e` scripts. Interactive prompts have to be checked by hand, since flags skip them.

Refactors must not change behavior. Scaffold the same set of flag combinations before and after, and diff the output folders.

## Project layout

See [AGENTS.md](AGENTS.md#layout) for the `src/` layout. Templates are organized as overlays:

- `templates/base` is copied first, then overlays are applied in the order `overlaysFor` returns them.
- An overlay's root `package.json` is a fragment: objects merge per key, arrays are replaced, dependencies are sorted. A root `gitignore` is appended to the project's `.gitignore`. Later overlays overwrite earlier files.
- Folders follow `category/choice`, with `category/common` for shared files.
- Anything that differs by Nest version or module system gets an explicit folder per variant.
- Variant folders nested inside a parent overlay are listed in `NESTED_OVERLAYS`, and the parent does not copy them.
- Template files named `gitignore` and `gitattributes` have no leading dot because npm drops `.gitignore` from published packages.
- Nest-owned packages use `"*"` as their version. Real ranges live in `RANGES` in `src/versions.ts`.
- Keep `src/` flat in the generated project. The Nest CLI only finds `app.module.ts` directly in `src/`.

## Adding an option or a choice

1. Add the value to the list in `src/options.ts`.
2. Add availability rules to `src/rules.ts` if it depends on Nest version or module system.
3. Map it to template folders in `src/overlays.ts` and add the folders under `templates/`.
4. Add the flag to `src/args.ts` (and `USAGE`), a resolver in `src/choices/`, and the call in `src/new.ts` at the right point in the prompt order.
5. If it is saved for the `previous` preset, update `src/settings.ts`.
6. If it adds a dependency with an install script, update `BUILD_SCRIPT_PACKAGES`.
7. Update the tests in `tests/` if you changed rules or overlays. The overlay tests assert exact lists on purpose, since overlay order decides which file wins.
8. Run `bun run build && bun run check:templates`. It fails on missing overlays, orphaned files and unresolved `"*"` placeholders.
9. Update the docs site and the README.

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

## Pull requests

Before opening one:

- [ ] `bun run check` passes
- [ ] `bun run test` passes
- [ ] `bun run build && bun run check:templates` passes
- [ ] You scaffolded a project with your change and it builds
- [ ] Flags, prompt order, presets, the settings file and the availability matrix are unchanged, or the change is called out and the docs are updated
- [ ] Commits follow the format above, one concern each
