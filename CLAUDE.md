# CLAUDE.md

This file provides guidance to Claude Code for the VoltCRM project (a fork of twentyhq/twenty).

## Quick Commands

```bash
yarn start                              # Full dev environment
npx nx test <package>                   # Run tests (twenty-front, twenty-server)
npx nx lint <package> --fix             # Lint with auto-fix
npx nx typecheck <package>              # Type check
npx nx run twenty-front:graphql:generate # Generate GraphQL types
npx nx run twenty-server:command workspace:sync-metadata -f # Sync metadata
```

## Architecture

| Layer | Tech | Package |
|-------|------|---------|
| Frontend | React 18, Recoil, Emotion, Vite | `twenty-front` |
| Backend | NestJS, TypeORM, GraphQL Yoga | `twenty-server` |
| UI Library | Shared components | `twenty-ui` |
| Monorepo | Nx + Yarn 4 | Root |

## Code Principles (MUST FOLLOW)

- **Functional components only** (no class components)
- **Named exports only** (no default exports)
- **Types over interfaces** (except extending third-party)
- **No 'any' type** - ever
- **Event handlers over useEffect** for state updates
- **Recoil** for state, **Emotion** for styling

## BEFORE CODING: Check Documentation

For these libraries, ALWAYS use Context7 BEFORE implementing:

| Library | Check For | Command |
|---------|-----------|---------|
| React 18 | Hooks, Suspense | `/project:docs react <topic>` |
| NestJS | Modules, guards | `/project:docs nestjs <topic>` |
| TypeORM | Entities, relations | `/project:docs typeorm <topic>` |
| Recoil | Atoms, selectors | `/project:docs recoil <topic>` |

## Safe Zone Map (Fork vs Upstream)

```
SAFE ZONES - Create VoltCRM features here:
├── packages/twenty-server/src/modules/voltcrm/  ✅
├── packages/twenty-front/src/modules/voltcrm/   ✅
├── CLAUDE.md, DEVOPS.md, railway.toml           ✅
└── .claude/, .mcp.json                          ✅

CAUTION ZONES - Modify carefully:
├── packages/twenty-server/src/engine/middlewares/  ⚠️
├── packages/twenty-server/src/database/commands/   ⚠️
└── package.json, yarn.lock                         ⚠️

DANGER ZONES - Avoid modifying (upstream churn):
├── packages/twenty-server/src/engine/core-modules/ 🚫
├── packages/twenty-server/src/modules/             🚫
├── packages/twenty-front/src/modules/              🚫
└── packages/twenty-front/src/generated/            🚫 NEVER
```

## Slash Commands

| Command | Purpose |
|---------|---------|
| `/project:preflight` | Safety check before implementing |
| `/project:docs` | Fetch library documentation |
| `/project:feature` | Implement feature with TDD |
| `/project:fix-issue` | Fix GitHub issue |
| `/project:test` | Run appropriate tests |
| `/project:review` | Code review changes |
| `/project:commit` | Create conventional commit |
| `/project:check-upstream` | Check for merge conflicts |
| `/project:sync-upstream` | Sync from twentyhq/twenty |
| `/project:deploy-staging` | Deploy to Railway staging |
| `/project:migrate` | Database migration workflow |

## Error Recovery

| Error | Fix |
|-------|-----|
| Build fails | Read full error, check recent changes |
| Tests fail | Run single test with `--verbose` |
| Lint errors | `npx nx lint <pkg> --fix` first |
| GraphQL mismatch | Run `graphql:generate` |

## MCP Tools

- **Context7**: Library docs - `mcp__context7__*`
- **Railway**: Deploy, logs - `mcp__Railway__*`
- **GitHub**: PRs, issues - `mcp__github__*`
- **Playwright**: Browser automation - `mcp__playwright__*`

## Railway Deployment

| Env | Branch | URL |
|-----|--------|-----|
| Staging | `staging` | stagingvoltcrm.up.railway.app |
| Production | `prod` | voltcrm.up.railway.app |

**Critical**: `PORT=3000` must be set. See `DEVOPS.md` for full infrastructure docs.

## GraphQL Changes

After ANY schema change:
1. Backend: Update resolver/entity
2. Generate: `npx nx run twenty-front:graphql:generate`
3. Frontend: Update components
4. NEVER edit `src/generated/` manually

## Database Migrations

Always generate (never write by hand):
```bash
npx nx run twenty-server:typeorm migration:generate \
  src/database/typeorm/core/migrations/common/[name] \
  -d src/database/typeorm/core/core.datasource.ts
```

For VoltCRM tables: prefix with `voltcrm_`
