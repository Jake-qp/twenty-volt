---
allowed-tools: Bash(git:*)
argument-hint: [message] (optional - will auto-generate if not provided)
description: Create a conventional commit with staged changes
model: haiku
---

Create commit: $ARGUMENTS

## Pre-Commit Checklist

**Before committing, ensure:**
- Local dev is running (`/project:dev status` shows all green)
- You've tested your changes at http://localhost:3001
- Tests pass (`/project:test`)

If not done, remind the user to test locally first.

---

## Workflow

### 1. CHECK STATUS
```bash
git status
git diff --staged
```

### 2. GENERATE OR USE MESSAGE
If no message provided, analyze staged changes and generate one.

### Conventional Commit Format
```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation only
- `style` - Formatting, no code change
- `refactor` - Code change that neither fixes nor adds
- `test` - Adding tests
- `chore` - Maintenance tasks

**Scopes (for this project):**
- `front` - Frontend changes
- `server` - Backend changes
- `voltcrm` - VoltCRM-specific features
- `ui` - UI component library
- `deps` - Dependency updates

### 3. CREATE COMMIT
```bash
git commit -m "<type>(<scope>): <description>"
```

### 4. CONFIRM
Show the commit that was created:
```bash
git log -1 --oneline
```
