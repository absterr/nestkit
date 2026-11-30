# Nestkit

Scaffold NestJS projects with the stack you choose, in the spirit of `create-next-app`. Pick the Nest version, module system, linting, test tools and environment validation instead of accepting one fixed setup.

[![npm version](https://img.shields.io/npm/v/@absterr/nestkit.svg)](https://www.npmjs.com/package/@absterr/nestkit)
[![license](https://img.shields.io/npm/l/@absterr/nestkit.svg)](LICENSE)

[Documentation](https://docs-nestkit.vercel.app) · [npm](https://www.npmjs.com/package/@absterr/nestkit) · [Contributing](CONTRIBUTING.md)

## Requirements

- Node.js 22.12 or later
- npm, pnpm, yarn or bun (nestkit detects what is installed).

## Quick start

```bash
npx @absterr/nestkit new my-app
```

Use `bunx` instead of `npx` if you prefer. To install it globally:

```bash
npm install -g @absterr/nestkit
nestkit new my-app
```

`nestkit create` is an alias for `nestkit new`. Generated projects keep `@nestjs/cli`, so `nest generate` still works.

## Presets

| Preset          | What you get                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Base**        | Plain NestJS, no extras                                                                                            |
| **Recommended** | The defaults of `nest new` for the chosen Nest version, plus agent files                                           |
| **Previous**    | The choices from your last Custom run (saved in `~/.nestkit/settings.json`). Only offered once a saved file exists |
| **Custom**      | Choose each tool yourself                                                                                          |

Recommended picks CommonJS, ESLint + Prettier, Jest and Supertest on Nest 11, and ESM, Oxlint + Prettier, Vitest and Supertest on Nest 12.

## Options

| Option                 | Choices                                                             |
| ---------------------- | ------------------------------------------------------------------- |
| NestJS                 | 11, 12                                                              |
| Module system          | CommonJS, ESM                                                       |
| Linting and formatting | Biome, ESLint + Prettier, Oxlint + Prettier, none                   |
| Unit tests             | Jest, Vitest, Mocha, none                                           |
| End-to-end tests       | Supertest, Playwright, Cypress, Selenium, none                      |
| Environment validation | Joi, class-validator, Zod, Valibot, ArkType, plain TypeScript, none |
| Agent files            | `AGENTS.md` and `CLAUDE.md`                                         |
| Git and install        | Initialize a repository, install dependencies                       |

Not every combination is offered:

- **Jest** is available only for Nest 11 with CommonJS.
- **ArkType** is available only with ESM.

## Non-interactive use

```bash
# Recommended defaults
nestkit new my-app --preset recommended --pm npm --skip-git

# Pick everything
nestkit new my-app --nest-version 12 --module-system esm \
  --code-quality oxlint --unit-tests vitest --e2e supertest --env zod
```

With no flags and no terminal, nestkit uses the Base preset. Passing `--code-quality`, `--unit-tests`, `--e2e` or `--env` selects Custom. Explicit flags override preset values.

| Flag                                  | Values                                                                                    |
| ------------------------------------- | ----------------------------------------------------------------------------------------- |
| `--pm`                                | `npm`, `pnpm`, `yarn`, `bun`                                                              |
| `--nest-version`                      | `latest`, `previous`, `11`, `12`                                                          |
| `--preset`                            | `base`, `recommended`, `previous`, `custom`                                               |
| `--module-system`                     | `cjs`, `esm`                                                                              |
| `--code-quality`                      | `biome`, `eslint`, `oxlint`, `none`                                                       |
| `--unit-tests`                        | `jest`, `vitest`, `mocha`, `none`                                                         |
| `--e2e`                               | `supertest`, `playwright`, `cypress`, `selenium`, `none`                                  |
| `--e2e-runner`                        | `jest`, `vitest`, `mocha` (needed for Supertest or Selenium when there are no unit tests) |
| `--env`                               | `joi`, `class-validator`, `zod`, `valibot`, `arktype`, `vanilla`, `none`                  |
| `--agent-files`, `--skip-agent-files` | Add or skip `AGENTS.md` and `CLAUDE.md`                                                   |
| `--git`, `--skip-git`                 | Initialize a git repository or not                                                        |
| `--skip-install`                      | Do not install dependencies                                                               |
| `--dry-run`                           | Show the choices and overlays without writing anything                                    |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
