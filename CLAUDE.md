# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Twenty is an open-source CRM built with modern technologies in a monorepo structure. The codebase is organized as an Nx workspace with multiple packages.

## Key Commands

### Development
```bash
# Start development environment (frontend + backend + worker)
yarn start

# Individual package development
npx nx start twenty-front     # Start frontend dev server
npx nx start twenty-server    # Start backend server
npx nx run twenty-server:worker  # Start background worker
```

### Testing
```bash
# Run tests
npx nx test twenty-front      # Frontend unit tests
npx nx test twenty-server     # Backend unit tests
npx nx run twenty-server:test:integration:with-db-reset  # Integration tests with DB reset

# Storybook
npx nx storybook:build twenty-front         # Build Storybook
npx nx storybook:serve-and-test:static twenty-front     # Run Storybook tests


When testing the UI end to end, click on "Continue with Email" and use the prefilled credentials.
```

### Code Quality
```bash
# Linting
npx nx lint twenty-front      # Frontend linting
npx nx lint twenty-server     # Backend linting
npx nx lint twenty-front --fix  # Auto-fix linting issues

# Type checking
npx nx typecheck twenty-front
npx nx typecheck twenty-server

# Format code
npx nx fmt twenty-front
npx nx fmt twenty-server
```

### Build
```bash
# Build packages
npx nx build twenty-front
npx nx build twenty-server
```

### Database Operations
```bash
# Database management
npx nx database:reset twenty-server         # Reset database
npx nx run twenty-server:database:init:prod # Initialize database
npx nx run twenty-server:database:migrate:prod # Run migrations

# Generate migration
npx nx run twenty-server:typeorm migration:generate src/database/typeorm/core/migrations/common/[name] -d src/database/typeorm/core/core.datasource.ts

# Sync metadata
npx nx run twenty-server:command workspace:sync-metadata
```

### GraphQL
```bash
# Generate GraphQL types
npx nx run twenty-front:graphql:generate
```

## Architecture Overview

### Tech Stack
- **Frontend**: React 18, TypeScript, Recoil (state management), Emotion (styling), Vite
- **Backend**: NestJS, TypeORM, PostgreSQL, Redis, GraphQL (with GraphQL Yoga)
- **Monorepo**: Nx workspace managed with Yarn 4

### Package Structure
```
packages/
├── twenty-front/          # React frontend application
├── twenty-server/         # NestJS backend API
├── twenty-ui/             # Shared UI components library
├── twenty-shared/         # Common types and utilities
├── twenty-emails/         # Email templates with React Email
├── twenty-website/        # Next.js documentation website
├── twenty-zapier/         # Zapier integration
└── twenty-e2e-testing/    # Playwright E2E tests
```

### Key Development Principles
- **Functional components only** (no class components)
- **Named exports only** (no default exports)
- **Types over interfaces** (except when extending third-party interfaces)
- **String literals over enums** (except for GraphQL enums)
- **No 'any' type allowed**
- **Event handlers preferred over useEffect** for state updates

### State Management
- **Recoil** for global state management
- Component-specific state with React hooks
- GraphQL cache managed by Apollo Client

### Backend Architecture
- **NestJS modules** for feature organization
- **TypeORM** for database ORM with PostgreSQL
- **GraphQL** API with code-first approach
- **Redis** for caching and session management
- **BullMQ** for background job processing

### Database
- **PostgreSQL** as primary database
- **Redis** for caching and sessions
- **TypeORM migrations** for schema management
- **ClickHouse** for analytics (when enabled)

## Development Workflow

IMPORTANT: Use Context7 for code generation, setup or configuration steps, or library/API documentation. Automatically use the Context7 MCP tools to resolve library IDs and get library docs without waiting for explicit requests.

### Before Making Changes
1. Always run linting and type checking after code changes
2. Test changes with relevant test suites
3. Ensure database migrations are properly structured
4. Check that GraphQL schema changes are backward compatible

### Code Style Notes
- Use **Emotion** for styling with styled-components pattern
- Follow **Nx** workspace conventions for imports
- Use **Lingui** for internationalization
- Components should be in their own directories with tests and stories

### Testing Strategy
- **Unit tests** with Jest for both frontend and backend
- **Integration tests** for critical backend workflows
- **Storybook** for component development and testing
- **E2E tests** with Playwright for critical user flows

## Important Files
- `nx.json` - Nx workspace configuration with task definitions
- `tsconfig.base.json` - Base TypeScript configuration
- `package.json` - Root package with workspace definitions
- `.cursor/rules/` - Development guidelines and best practices
- `railway.toml` - Railway deployment configuration (critical for Docker builds)

---

## Railway Deployment (VoltCRM)

> **CRITICAL**: This section documents the Railway infrastructure. Read this before making any deployment or environment changes.

### Project Overview

VoltCRM is hosted on Railway with the following environments:

| Environment | Branch | URL | Purpose |
|-------------|--------|-----|---------|
| **staging** | `staging` | https://stagingvoltcrm.up.railway.app | Development/testing |
| **production-new** | `prod` | https://voltcrm.up.railway.app | Live production |

### Architecture Per Environment

Each environment contains these services:

```
┌─────────────────────────────────────────────────────────────┐
│                     Railway Environment                      │
├─────────────────────────────────────────────────────────────┤
│  twenty-volt-github     ← Main app (NestJS + React)         │
│  Twenty Worker          ← Background job processor          │
│  Postgres               ← PostgreSQL database               │
│  Redis                  ← Cache & session store             │
│  [env]-storage-bucket   ← S3-compatible object storage      │
└─────────────────────────────────────────────────────────────┘
```

### Critical Configuration

#### 1. PORT Variable (MUST be set)
```
PORT=3000
NODE_PORT=3000
```
**Why**: Railway routes external traffic to the PORT. NestJS listens on NODE_PORT. Both must be 3000.
**Symptom if missing**: "Application failed to respond" error, 502 Bad Gateway.

#### 2. railway.toml (in repo root)
```toml
[build]
builder = "dockerfile"
dockerfilePath = "packages/twenty-docker/twenty/Dockerfile"
```
**Why**: Railway can't find the Dockerfile in monorepo structure without this.
**Symptom if missing**: Build fails with "No Dockerfile found".

#### 3. Environment-Specific Storage Buckets
Each environment MUST have its own storage bucket with matching credentials:

**Staging**:
- `STORAGE_S3_NAME` = `stagingvoltcrm-storage-bucket-*`
- Credentials from staging's Object Storage service

**Production**:
- `STORAGE_S3_NAME` = `voltcrm-prod-storage-*`
- Credentials from production's Object Storage service

**Why**: Prevents data leakage between environments.

#### 4. Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Railway routing port | `3000` |
| `NODE_PORT` | NestJS listen port | `3000` |
| `SERVER_URL` | Public URL (with https://) | `https://voltcrm.up.railway.app` |
| `PG_DATABASE_URL` | Postgres connection string | `postgres://...@postgres.railway.internal:5432/postgres` |
| `REDIS_URL` | Redis connection string | `redis://...@redis.railway.internal:6379` |
| `APP_SECRET` | Encryption secret | Random 32-char string |
| `STORAGE_TYPE` | Storage backend | `S3` |
| `STORAGE_S3_NAME` | Bucket name | From Railway Object Storage |
| `STORAGE_S3_ENDPOINT` | S3 endpoint | `https://storage.railway.app` |
| `STORAGE_S3_REGION` | S3 region | `auto` |
| `STORAGE_S3_ACCESS_KEY_ID` | S3 access key | From Railway Object Storage |
| `STORAGE_S3_SECRET_ACCESS_KEY` | S3 secret | From Railway Object Storage |

### Common Issues & Fixes

#### "Application failed to respond" / 502 Error
1. Check `PORT=3000` is set on the service
2. Verify the domain is attached to the correct service (twenty-volt-github)
3. Check deploy logs show "Nest application successfully started"

#### Domain not routing after project restore
1. Go to service Settings → Networking
2. Delete the existing domain
3. Re-add the domain (Railway regenerates routing)

#### Build fails - Dockerfile not found
Ensure `railway.toml` exists in repo root with correct `dockerfilePath`.

#### Storage/uploads not working
Verify `STORAGE_S3_*` variables point to the correct environment's bucket.

### Deployment Flow

```
GitHub Push → Railway detects branch → Builds Docker image → Deploys

staging branch  →  staging environment
prod branch     →  production-new environment
```

### DO NOT

- Delete Railway environments without backup
- Share storage buckets between environments
- Remove `PORT` variable
- Modify `railway.toml` without testing
- Push directly to `prod` branch without testing on `staging`

### Railway CLI Commands (via MCP)

The Railway MCP server provides these tools:
- `mcp__Railway__list-services` - List services in environment
- `mcp__Railway__list-variables` - Show env vars for a service
- `mcp__Railway__set-variables` - Set env vars
- `mcp__Railway__get-logs` - View deployment logs
- `mcp__Railway__deploy` - Trigger deployment

### Upstream Sync Strategy

This is a fork of [twentyhq/twenty](https://github.com/twentyhq/twenty). To sync upstream:

```bash
git fetch upstream
git checkout staging
git merge upstream/main
# Resolve conflicts, test, then push
git push origin staging
```

The `main` branch tracks upstream. Feature work happens on `staging`.
