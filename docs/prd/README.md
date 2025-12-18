# PRD V1B - Multi-Agent Workflow

This directory contains the Product Requirements Document and implementation tasks for the Local B2B Outreach CRM feature.

## Quick Start for AI Agents

**To work on a specific PR, simply say:**
```
Work on PR1
```
or
```
Execute docs/prd/tasks/PR1-data-model.md
```

The task file contains all instructions needed - the agent will self-orchestrate through preflight, implementation, testing, review, and commit.

## Directory Structure

```
docs/prd/
├── README.md                     # This file
├── PRD-V1B.md                    # Original PRD (source of truth)
├── IMPLEMENTATION-PLAN.md        # Master technical plan
├── UI-DESIGN-GUIDELINES.md       # UI patterns (MUST READ for frontend)
└── tasks/
    ├── PR1-data-model.md         # Data model foundation
    ├── PR2-pipeline-workflows.md # Pipeline & playbook workflows
    ├── PR3-asset-library.md      # Asset library & proof packs (frontend)
    ├── PR4-ai-personalization.md # AI personalization & task drawer (frontend)
    ├── PR5-va-queue.md           # VA execution UX (frontend)
    └── PR6-csv-import.md         # CSV import module (frontend)
```

## PR Dependency Chain

```
PR1 (Data Model) ─┬─► PR2 (Workflows) ─► PR4 (AI) ─► PR5 (VA Queue)
                  │
                  └─► PR3 (Assets) ─────► PR4 (AI)
                  │
                  └─► PR6 (CSV Import)
```

**Critical:** PR1 MUST be merged before any other PR can start.

## Task Status Tracking

| PR | Status | Branch | Depends On |
|----|--------|--------|------------|
| PR1 | `MERGED` | `feat/voltcrm-data-model` | None |
| PR2 | `MERGED` | `feat/voltcrm-pipeline-workflows` | PR1 |
| PR3 | `NOT_STARTED` | `feat/voltcrm-asset-library` | PR1 |
| PR4 | `NOT_STARTED` | `feat/voltcrm-ai-personalization` | PR1, PR3, PR2 |
| PR5 | `NOT_STARTED` | `feat/voltcrm-va-queue` | PR1, PR4 |
| PR6 | `NOT_STARTED` | `feat/voltcrm-csv-import` | PR1 |

**Status values:** `NOT_STARTED` | `IN_PROGRESS` | `BLOCKED` | `REVIEW` | `MERGED`

## Agent Handoff Protocol

When starting work in a new Claude Code session:

1. **Read this README** to understand current status
2. **Check dependency status** - don't start if dependencies aren't merged
3. **Read the specific task file** - it has everything you need
4. **Follow the workflow** - the task file is self-orchestrating

## Updating Status

After completing a PR:
1. Update the task file's `Status:` field
2. Update this README's status table
3. Commit these changes with the PR

## Key Reference Files

- `CLAUDE.md` - Development principles and safe zones
- `DEVOPS.md` - Railway deployment documentation
- `docs/prd/UI-DESIGN-GUIDELINES.md` - **CRITICAL for frontend PRs** - UI patterns and components
- `.claude/commands/` - Slash commands for workflow automation

## UI Consistency Rule

**For PR3, PR4, PR5, PR6 (frontend work):**
- MUST read `UI-DESIGN-GUIDELINES.md` before writing any components
- MUST use existing Twenty components (Button, Tag, Select, TextInput)
- MUST use theme variables - NEVER hardcode colors or spacing
- MUST reference `RecordCard.tsx` and `TaskRow.tsx` for patterns

---

## Testing Requirements (CRITICAL)

**EVERY PR MUST follow these testing requirements before committing:**

1. **Read `TESTING-GUIDELINES.md`** - Comprehensive testing patterns and examples
2. **Write unit tests** for all new hooks, services, and utilities
3. **Write component tests** for all new UI components
4. **Run automated tests** - All tests must pass before committing
5. **Manual verification** - Follow the manual testing checklist in each task file

### Quick Test Commands

```bash
# TypeScript compilation (MUST pass)
npx nx typecheck twenty-front
npx nx typecheck twenty-server

# Lint (MUST pass)
npx nx lint twenty-front --fix
npx nx lint twenty-server --fix

# Run tests
npx nx test twenty-front --testPathPattern=voltcrm
npx nx test twenty-server --testPathPattern=voltcrm

# Full test suite (check for regressions)
npx nx test twenty-front --passWithNoTests
npx nx test twenty-server --passWithNoTests
```

### Test Coverage Requirements

| Category | Minimum | Target |
|----------|---------|--------|
| Hooks | 80% | 90% |
| Services | 80% | 90% |
| Utilities | 90% | 100% |
| Components | 50% | 70% |

### DO NOT Commit If:
- TypeScript compilation fails
- Lint has errors
- Tests are failing
- Manual testing reveals bugs
- Console has errors in browser

**Tests are not optional.** Code that "looks like it works" but hasn't been tested will break later.
