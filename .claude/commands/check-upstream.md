---
allowed-tools: Bash(git:*)
description: Check if current changes will conflict with upstream twentyhq/twenty
model: haiku
---

Check for potential upstream merge conflicts.

## Workflow

### 1. FETCH LATEST UPSTREAM
```bash
git fetch upstream 2>/dev/null || git remote add upstream https://github.com/twentyhq/twenty.git && git fetch upstream
```

### 2. GET CHANGED FILES
```bash
git diff --name-only HEAD
git diff --name-only --staged
```

### 3. CHECK EACH FILE AGAINST UPSTREAM
For each changed file, check if upstream has modifications:
```bash
git log --oneline upstream/main -- <file> | head -5
```

### 4. IDENTIFY CONFLICTS
Compare local changes with upstream changes:
```bash
git diff upstream/main -- <file>
```

### 5. CATEGORIZE RISK

**NO RISK (fork-specific files):**
- CLAUDE.md, DEVOPS.md, railway.toml
- .claude/, .mcp.json
- voltcrm/ directories

**LOW RISK (rarely changed upstream):**
- Configuration files
- Documentation

**MEDIUM RISK (occasionally updated):**
- package.json (dependency updates)
- Test files

**HIGH RISK (frequently updated):**
- Engine code
- Core modules
- Frontend modules

### 6. REPORT

Output:
- Files with no upstream conflict risk
- Files with potential conflicts (with upstream commit summary)
- Recommended merge strategy:
  - Safe to merge
  - Needs manual review
  - Should rebase first
