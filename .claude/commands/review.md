---
allowed-tools: Bash(git:*), Read, Grep, Glob
description: Review uncommitted changes for issues and code quality
model: opus
---

Review current changes for code quality and potential issues.

## Workflow

### 1. GET CHANGES
```bash
git diff
git diff --staged
git status
```

### 2. ANALYZE EACH CHANGED FILE

For each modified file, check:

**Code Principles Violations:**
- [ ] Class components used (should be functional)
- [ ] Default exports used (should be named)
- [ ] `any` type used (should be specific types)
- [ ] Interface used where type would work
- [ ] useEffect used where event handler would work

**Upstream Conflict Risk:**
- [ ] Is file in DANGER ZONE (engine/, modules/)?
- [ ] Will changes conflict with upstream?

**Security Issues:**
- [ ] Secrets or credentials exposed?
- [ ] SQL injection vulnerabilities?
- [ ] XSS vulnerabilities?

**Best Practices:**
- [ ] Tests added for new functionality?
- [ ] Error handling present?
- [ ] Types properly defined?

### 3. CHECK IMPORTS
Verify import paths are correct:
- Frontend: `@/modules/...` pattern
- Backend: `src/modules/...` pattern
- No cross-package relative imports

### 4. RUN AUTOMATED CHECKS
```bash
npx nx affected:lint
npx nx affected:typecheck
```

### 5. REPORT
Provide:
- Summary of changes
- Issues found (critical/warning/info)
- Suggestions for improvement
- Ready to commit? (yes/no with reasons)

---

## Reminder

**Code review is not a substitute for local testing.**

Before committing:
1. Ensure `/project:dev` is running
2. Manually test changes at http://localhost:3001
3. Run `/project:test` to verify all tests pass

Only then proceed with `/commit`.
