---
allowed-tools: Read, Grep, Glob, mcp__context7__*, Bash(git:*)
description: Safety check before implementing a feature - checks zones and documentation
model: sonnet
---

Pre-implementation safety check for: $ARGUMENTS

## Safety Analysis

### 1. IDENTIFY TARGET AREA
Based on the feature description, determine:
- Which packages will be affected (twenty-front, twenty-server, etc.)
- Which directories will need changes
- What libraries/APIs will be used

### 2. ZONE CHECK

**SAFE ZONES (proceed freely):**
- `CLAUDE.md`, `DEVOPS.md`, `railway.toml`
- `.claude/`, `.mcp.json`
- `packages/*/src/modules/voltcrm/` (fork-specific)

**CAUTION ZONES (proceed carefully):**
- `packages/twenty-server/src/engine/middlewares/`
- `packages/twenty-server/src/database/commands/`
- `package.json`, `yarn.lock`

**DANGER ZONES (avoid if possible):**
- `packages/twenty-server/src/engine/core-modules/`
- `packages/twenty-server/src/modules/` (upstream)
- `packages/twenty-front/src/modules/` (upstream)
- `packages/twenty-front/src/generated/` (NEVER touch)

### 3. UPSTREAM CONFLICT CHECK
```bash
git fetch upstream 2>/dev/null || echo "Upstream not configured"
git log --oneline upstream/main..HEAD -- <affected-paths> 2>/dev/null | head -5
```

### 4. DOCUMENTATION CHECK
For each library that will be used:
1. Resolve library ID: `mcp__context7__resolve-library-id`
2. Get relevant docs: `mcp__context7__get-library-docs`

Key libraries to check:
- React 18 (hooks, state, effects)
- NestJS (modules, services, guards)
- TypeORM (entities, relations)
- Recoil (atoms, selectors)
- Emotion (styled components)

### 5. EXISTING PATTERNS
Search for similar implementations:
```
Use Grep to find existing patterns for the feature type
```

### 6. RECOMMENDATION

Output one of:
- **GO** - Safe to proceed. Provide recommended approach.
- **CAUTION** - Can proceed with care. List specific risks.
- **NO-GO** - Should not proceed as planned. Suggest alternative approach.

Include:
- Recommended file locations
- Libraries to use (with Context7 docs fetched)
- Existing patterns to follow
- Potential upstream conflict risks
