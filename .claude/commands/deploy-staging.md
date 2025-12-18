---
allowed-tools: Bash(git:*), mcp__Railway__*
description: Deploy current branch to Railway staging environment
model: sonnet
---

Deploy to staging environment.

## Workflow

### 1. PRE-FLIGHT CHECKS
```bash
git branch --show-current
git status
```

Verify:
- On `staging` branch (or ready to merge to staging)
- Working directory is clean
- All changes committed

### 2. RUN TESTS
```bash
npx nx affected:lint
npx nx affected:test
```

Do not proceed if tests fail.

### 3. PUSH TO STAGING
```bash
git push origin staging
```

Railway auto-deploys from staging branch.

### 4. MONITOR DEPLOYMENT
Use Railway MCP tools:
```
mcp__Railway__list-deployments with workspacePath="/Users/jra/Documents/VS Code Projects/twenty-volt"
mcp__Railway__get-logs with workspacePath="...", logType="build"
```

### 5. VERIFY DEPLOYMENT
Check deployment status:
- Build logs for errors
- Deploy logs for startup issues
- Health check: https://stagingvoltcrm.up.railway.app

### 6. REPORT
- Deployment status (success/failure)
- Build time
- Any warnings or errors
- URL: https://stagingvoltcrm.up.railway.app

## CRITICAL REMINDERS
- `PORT=3000` must be set in Railway
- Check for "Nest application successfully started" in logs
- If 502 error, check PORT variable first
