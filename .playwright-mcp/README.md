# Playwright MCP Authentication

This directory stores persistent auth state for Playwright MCP testing.

## Quick Start for Agents

**DO NOT use UI login.** Use the API-based auth setup instead.

### Step 1: Generate Auth Token
```bash
cd packages/twenty-e2e-testing
npx playwright test auth.setup.ts --project=auth-setup
```

This creates `.auth/user.json` with valid tokens.

### Step 2: Use Playwright MCP

1. Navigate to any page first:
   ```
   browser_navigate: http://localhost:3001
   ```

2. Inject the auth cookie:
   ```
   browser_evaluate: () => { document.cookie = 'tokenPair=<value-from-auth-file>; path=/'; return true; }
   ```

3. Navigate again to apply auth:
   ```
   browser_navigate: http://localhost:3001/voltcrm
   ```

### Extract Token Value
```bash
cat packages/twenty-e2e-testing/.auth/user.json | python3 -c "import json,sys; data=json.load(sys.stdin); cookie = next((c for c in data['cookies'] if c['name']=='tokenPair'), None); print(cookie['value'] if cookie else '')"
```

## Files

| File | Purpose |
|------|---------|
| `packages/twenty-e2e-testing/.auth/user.json` | Saved browser state (cookies) |
| `packages/twenty-e2e-testing/tests/auth.setup.ts` | API-based auth script |

## Credentials (local only)
- Email: tim@apple.dev
- Password: tim@apple.dev

## Troubleshooting

### Auth fails / "Wrong password"
```bash
npx nx run twenty-server:database:reset
cd packages/twenty-e2e-testing && npx playwright test auth.setup.ts --project=auth-setup
```

### VoltCRM objects return 404
```bash
npx nx run twenty-server:command workspace:sync-metadata -f
```

### Tokens expired
Regenerate:
```bash
cd packages/twenty-e2e-testing && npx playwright test auth.setup.ts --project=auth-setup
```
