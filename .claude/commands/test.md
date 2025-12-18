---
allowed-tools: Bash(npx nx:*), Bash(yarn:*), Read
argument-hint: [package-name] or "affected"
description: Run tests for a package or affected packages
model: haiku
---

Run tests: $ARGUMENTS

## Usage Examples
- `/project:test twenty-front` - Run frontend tests
- `/project:test twenty-server` - Run backend tests
- `/project:test affected` - Run tests for affected packages only
- `/project:test integration` - Run integration tests with DB reset

## Commands

### Unit Tests
```bash
npx nx test <package>
```

### Integration Tests (backend)
```bash
npx nx run twenty-server:test:integration:with-db-reset
```

### Affected Only
```bash
npx nx affected:test
```

### With Coverage
```bash
npx nx test <package> --coverage
```

## After Running
Report:
- Pass/fail status
- Number of tests run
- Any failures with file:line references
- Suggestions for fixing failures
