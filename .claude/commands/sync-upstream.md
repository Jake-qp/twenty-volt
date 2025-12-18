---
allowed-tools: Bash(git:*), Bash(npx nx:*)
description: Sync fork with upstream twentyhq/twenty repository
model: sonnet
---

Sync with upstream twentyhq/twenty repository.

## Workflow

### 1. FETCH UPSTREAM
```bash
git fetch upstream
```

If upstream remote doesn't exist:
```bash
git remote add upstream https://github.com/twentyhq/twenty.git
git fetch upstream
```

### 2. CHECK CURRENT BRANCH
```bash
git branch --show-current
git status
```

Ensure working directory is clean before merging.

### 3. MERGE UPSTREAM
```bash
git checkout staging
git merge upstream/main
```

### 4. HANDLE CONFLICTS
If conflicts occur:
1. List conflicting files
2. For each conflict:
   - If in SAFE ZONE (CLAUDE.md, DEVOPS.md, .claude/, railway.toml): Keep ours
   - If in CAUTION ZONE (middlewares, database commands): Review carefully
   - If in DANGER ZONE (engine, modules): Usually take upstream
3. After resolving: `git add <files>` and `git commit`

### 5. VERIFY BUILD
```bash
npx nx affected:lint
npx nx affected:test
```

### 6. REPORT
- Files updated from upstream
- Conflicts resolved (if any)
- Test results
- Ready to push? `git push origin staging`

## CAUTION
- Never force push
- Always test after merge
- If unsure about a conflict, ask before resolving
