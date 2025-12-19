# CLAUDE.md

This file provides guidance to Claude Code for the VoltCRM project (a fork of twentyhq/twenty).

---

## Vibe Coder Quick Start

**Start local dev (one command):**
```
/project:dev
```

**Other useful commands:**
| Command | What it does |
|---------|--------------|
| `/project:dev` | Start databases + servers |
| `/project:dev stop` | Stop everything |
| `/project:dev status` | Check what's running |
| `/project:test` | Run tests |
| `/project:review` | Review your changes |
| `/commit` | Commit with good message |

**URLs when running locally:**
- Frontend: http://localhost:3001
- Backend: http://localhost:3000
- Login: Just click "Continue" (email is pre-filled)

**Development Workflow (ALWAYS follow this order):**
1. `/project:dev` - Start local environment
2. Make your changes
3. Test at http://localhost:3001
4. `/project:test` - Run tests
5. `/commit` - Commit changes
6. `git push origin staging` - Deploy to staging

**IMPORTANT**: Never push to staging without testing locally first!

---

## Local Testing Credentials

**Test Account:**
- Email: `jake@quickpointdigital.com`
- Password: `Tsnapper@987`
- Workspace: `Coharbor Electric`

**Database Reset (for fresh setup):**
```bash
# Reset with demo data (creates "Y Combinator" workspace)
npx nx run twenty-server:database:reset

# Reset WITHOUT seed data (clean slate - use this for custom accounts)
npx nx run twenty-server:database:reset:no-seed
```

After running `reset:no-seed`, go to http://localhost:3001 to create the test account and workspace.

---

## Context Hygiene

- Use `/clear` between unrelated tasks to reset context
- Run `/compact` when context meter hits ~70%
- Use subagents for research to preserve main context
- Custom commands: type `/project:` to see all available

## Documentation Rules

**Plan mode is great, but write plan files to the project - not `~/.claude/plans/`.**

When using plan mode, ignore the suggested `~/.claude/plans/` path. Instead write to:

| Task | Write Plan To |
|------|---------------|
| PRD analysis, gap analysis | `docs/prd/ANALYSIS.md` |
| PR/task specifications | `docs/prd/tasks/PRX-name.md` |
| Implementation planning | `docs/prd/tasks/` (update existing or create new) |
| Architecture decisions | `docs/ARCHITECTURE.md` or relevant task file |

**Rule:** Plan files belong in `docs/` so they're version controlled with the project.

### PR Documentation Updates (MANDATORY)

**After completing work on any PR, ALWAYS update the PR documentation before committing.**

| When | Action |
|------|--------|
| PR work complete | Update `docs/prd/tasks/PRX-*.md` with implementation summary |
| Bugs discovered | Document in "Known Issues" or "Troubleshooting" section |
| Key learnings | Add to "Key Technical Details" for future agents |

**What to document:**
- Files created/modified/deleted
- Key technical decisions and why
- Variable paths, data structures, or patterns discovered
- Testing results (what was tested, what passed)
- Acceptance criteria checkboxes (mark complete)
- Status update (IN_PROGRESS → COMPLETE)

**Why:** Future agents (or you after `/compact`) lose context. PR docs are the knowledge transfer mechanism.

## Model Optimization (Cost Savings)

When the user requests these tasks conversationally, **use the Skill tool** to route through cheaper models:

| User says | Skill to use | Model | Cost |
|-----------|--------------|-------|------|
| "commit that", "commit changes" | `commit` | Haiku | $ |
| "run tests", "test the frontend" | `test` | Haiku | $ |
| "look up X docs", "check the API" | `docs` | Haiku | $ |
| "start dev", "stop servers" | `dev` | Haiku | $ |
| "check upstream conflicts" | `check-upstream` | Haiku | $ |
| "deploy to staging" | `deploy-staging` | Sonnet | $$ |
| "run a migration" | `migrate` | Sonnet | $$ |
| "review my changes" | `review` | Opus | $$$$ |

**Stay in main conversation for:**
- Feature implementation (needs back-and-forth, planning)
- Issue debugging (needs investigation, discussion)
- Complex multi-step tasks (needs context continuity)

This saves money by using Haiku/Sonnet for mechanical tasks instead of Opus.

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

## Error Recovery

| Error | Fix |
|-------|-----|
| Build fails | Read full error, check recent changes |
| Tests fail | Run single test with `--verbose` |
| Lint errors | `npx nx lint <pkg> --fix` first |
| GraphQL mismatch | Run `graphql:generate` |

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
