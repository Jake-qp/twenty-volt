# VoltCRM Backend Modules

This directory contains **fork-specific backend modules** for VoltCRM.

## Why This Directory Exists

This is a **SAFE ZONE** for VoltCRM customizations. Code here:
- Will NOT conflict with upstream twentyhq/twenty updates
- Is isolated from core Twenty functionality
- Can be safely developed without merge conflict concerns

## Guidelines

### DO
- Create new NestJS modules here for VoltCRM-specific features
- Import and extend upstream services (don't modify them)
- Prefix database tables with `voltcrm_`
- Add tests alongside your modules

### DON'T
- Move upstream code here
- Modify files outside this directory for VoltCRM features
- Create dependencies that upstream code relies on

## Structure

```
voltcrm/
├── feature-name/
│   ├── feature-name.module.ts
│   ├── feature-name.service.ts
│   ├── feature-name.resolver.ts (if GraphQL)
│   ├── feature-name.controller.ts (if REST)
│   └── __tests__/
│       └── feature-name.spec.ts
```

## Example Module

```typescript
// voltcrm-settings.module.ts
import { Module } from '@nestjs/common';
import { VoltcrmSettingsService } from './voltcrm-settings.service';

@Module({
  providers: [VoltcrmSettingsService],
  exports: [VoltcrmSettingsService],
})
export class VoltcrmSettingsModule {}
```

## Database Migrations

For VoltCRM-specific tables:
1. Create migrations in `src/database/typeorm/voltcrm/migrations/`
2. Prefix table names with `voltcrm_`
3. Keep separate from upstream migration path
