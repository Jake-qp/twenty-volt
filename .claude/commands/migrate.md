---
allowed-tools: Bash(npx nx:*), Read, Edit, Grep
argument-hint: [migration-name]
description: Generate and apply a database migration safely
model: sonnet
---

Database migration: $ARGUMENTS

## Workflow

### 1. GENERATE MIGRATION
NEVER write migrations by hand. Always generate:

```bash
npx nx run twenty-server:typeorm migration:generate src/database/typeorm/core/migrations/common/$ARGUMENTS -d src/database/typeorm/core/core.datasource.ts
```

### 2. REVIEW GENERATED SQL
Read the generated migration file and verify:
- Table/column names are correct
- No destructive operations unless intended
- Foreign keys and indexes are appropriate

### 3. TEST LOCALLY
```bash
npx nx run twenty-server:database:migrate:prod
```

Watch for errors. If migration fails:
- Check entity definitions
- Verify database connection
- Review migration SQL

### 4. SYNC METADATA
After migration:
```bash
npx nx run twenty-server:command workspace:sync-metadata -f
```

### 5. VERIFY
Run tests to ensure nothing broke:
```bash
npx nx run twenty-server:test:integration:with-db-reset
```

## FORK-SPECIFIC MIGRATIONS
For VoltCRM-specific tables:
- Prefix table names with `voltcrm_`
- Create in separate directory: `src/database/typeorm/voltcrm/migrations/`
- This keeps fork migrations separate from upstream

## ROLLBACK
If needed, TypeORM migrations can be reverted:
```bash
npx nx run twenty-server:typeorm migration:revert -d src/database/typeorm/core/core.datasource.ts
```

## WARNINGS
- Always backup production before migrating
- Test on staging first
- Never modify upstream migration files
