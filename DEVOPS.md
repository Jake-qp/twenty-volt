# VoltCRM DevOps Documentation

> Last updated: December 2025

This document provides comprehensive DevOps documentation for the VoltCRM Railway infrastructure.

## Table of Contents
- [Quick Reference](#quick-reference)
- [Infrastructure Overview](#infrastructure-overview)
- [Environment Details](#environment-details)
- [Deployment Guide](#deployment-guide)
- [Troubleshooting](#troubleshooting)
- [Maintenance Procedures](#maintenance-procedures)

---

## Quick Reference

### URLs
| Environment | App URL | Railway Dashboard |
|-------------|---------|-------------------|
| Staging | https://stagingvoltcrm.up.railway.app | [Railway Project](https://railway.com/project/12d420b7-269d-46b4-bfad-89dcdbae4811) |
| Production | https://voltcrm.up.railway.app | Same project, `production-new` environment |

### Branch → Environment Mapping
```
main     → (tracks upstream twentyhq/twenty)
staging  → staging environment
prod     → production-new environment
```

### Critical Files
| File | Purpose |
|------|---------|
| `railway.toml` | Tells Railway where to find Dockerfile |
| `packages/twenty-docker/twenty/Dockerfile` | Multi-stage Docker build |
| `CLAUDE.md` | AI agent instructions (includes Railway docs) |

---

## Infrastructure Overview

### Railway Project Structure

```
VoltCRM (Railway Project)
├── staging (Environment)
│   ├── twenty-volt-github          # Main application
│   ├── Twenty Worker               # Background jobs
│   ├── Postgres                    # Database
│   ├── Redis                       # Cache/sessions
│   └── stagingvoltcrm-storage-*    # Object storage
│
└── production-new (Environment)
    ├── twenty-volt-github          # Main application
    ├── Twenty Worker               # Background jobs
    ├── Postgres                    # Database
    ├── Redis                       # Cache/sessions
    └── voltcrm-prod-storage-*      # Object storage
```

### Service Connections

```
                    ┌──────────────────┐
                    │  Railway Edge    │
                    │  (Load Balancer) │
                    └────────┬─────────┘
                             │ PORT 3000
                    ┌────────▼─────────┐
                    │ twenty-volt-github│
                    │   (NestJS App)   │
                    └────────┬─────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│   Postgres    │   │     Redis     │   │ Object Storage│
│  :5432        │   │    :6379      │   │    (S3 API)   │
└───────────────┘   └───────────────┘   └───────────────┘
        │
        ▼
┌───────────────┐
│ Twenty Worker │
│ (Background)  │
└───────────────┘
```

---

## Environment Details

### Staging Environment

**Purpose**: Development and testing before production deployment

**GitHub Branch**: `staging`

**Domain**: `stagingvoltcrm.up.railway.app`

**Key Variables**:
```env
PORT=3000
NODE_PORT=3000
SERVER_URL=https://stagingvoltcrm.up.railway.app
STORAGE_TYPE=S3
STORAGE_S3_NAME=stagingvoltcrm-storage-bucket-gmwgsm
STORAGE_S3_ENDPOINT=https://storage.railway.app
STORAGE_S3_REGION=auto
```

### Production Environment

**Purpose**: Live production serving real users

**GitHub Branch**: `prod`

**Domain**: `voltcrm.up.railway.app`

**Key Variables**:
```env
PORT=3000
NODE_PORT=3000
SERVER_URL=https://voltcrm.up.railway.app
STORAGE_TYPE=S3
STORAGE_S3_NAME=voltcrm-prod-storage-xctag1
STORAGE_S3_ENDPOINT=https://storage.railway.app
STORAGE_S3_REGION=auto
```

---

## Local Development (Required Before Deployment)

**All changes MUST be tested locally before pushing to staging.**

### Start Local Environment

```bash
# Using the dev script
./scripts/dev.sh start

# Or using Claude Code
/project:dev
```

### Verify Everything Works

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3001 |
| Backend | http://localhost:3000 |
| GraphQL | http://localhost:3000/graphql |

Login: Click "Continue" with the pre-filled email.

### Run Tests

```bash
npx nx test twenty-front
npx nx test twenty-server

# Or using Claude Code
/project:test
```

### Check Status

```bash
./scripts/dev.sh status

# Or using Claude Code
/project:dev status
```

### Stop Local Environment

```bash
./scripts/dev.sh stop

# Or using Claude Code
/project:dev stop
```

---

## Deployment Guide

### Automatic Deployment

Railway automatically deploys when you push to the connected branch.

**IMPORTANT**: Only push after local testing passes!

```bash
# Deploy to staging
git checkout staging
git push origin staging

# Deploy to production
git checkout prod
git merge staging  # After testing on staging
git push origin prod
```

### Manual Deployment (Railway CLI)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to project
railway link

# Deploy current directory
railway up
```

### Creating a New Environment

1. Go to Railway Dashboard → Project → Environments
2. Click "New Environment"
3. Choose "Duplicate from" and select `staging`
4. Update these variables for the new environment:
   - `SERVER_URL` - new domain
   - `STORAGE_S3_*` - create new Object Storage and use its credentials
   - `PORT=3000` - MUST be set
5. Create Object Storage service in the new environment
6. Update storage variables with new bucket credentials

---

## Troubleshooting

### Issue: "Application failed to respond" / 502 Error

**Symptoms**:
- Browser shows Railway error page
- `curl` returns 502

**Root Causes & Fixes**:

1. **Missing PORT variable**
   ```bash
   # Check if PORT is set
   railway variables

   # Set PORT if missing
   railway variables set PORT=3000
   ```

2. **Domain not attached to correct service**
   - Go to `twenty-volt-github` service → Settings → Networking
   - Verify domain is listed under Public Networking
   - If missing, add it

3. **Application crashed**
   ```bash
   # Check logs
   railway logs --service twenty-volt-github
   ```

### Issue: Build Fails - "Dockerfile not found"

**Cause**: Missing or incorrect `railway.toml`

**Fix**: Ensure `railway.toml` exists in repo root:
```toml
[build]
builder = "dockerfile"
dockerfilePath = "packages/twenty-docker/twenty/Dockerfile"
```

### Issue: Domain Returns 404

**Symptoms**:
- Health check works internally
- External domain returns 404 or "Application not found"

**Fix**:
1. Go to service → Settings → Networking
2. Remove the domain
3. Re-add the domain
4. Wait for SSL certificate provisioning

### Issue: Storage/Uploads Not Working

**Symptoms**:
- File uploads fail
- Images don't load

**Diagnosis**:
```bash
# Check storage variables
railway variables | grep STORAGE
```

**Fix**: Ensure all `STORAGE_S3_*` variables match the Object Storage service in the same environment.

### Issue: Database Connection Failed

**Symptoms**:
- "ECONNREFUSED" errors in logs
- App crashes on startup

**Diagnosis**:
```bash
# Check database URL
railway variables | grep PG_DATABASE
```

**Fix**: Ensure `PG_DATABASE_URL` uses `postgres.railway.internal` (internal DNS).

---

## Maintenance Procedures

### Viewing Logs

```bash
# Recent deploy logs
railway logs --service twenty-volt-github

# Build logs
railway logs --service twenty-volt-github --build

# Worker logs
railway logs --service "Twenty Worker"
```

### Database Operations

```bash
# Connect to database
railway connect postgres

# Run migrations (from repo root)
railway run npx nx run twenty-server:database:migrate:prod
```

### Restarting Services

In Railway Dashboard:
1. Go to service
2. Click "Deployments"
3. Click "Redeploy" on the latest deployment

Or use CLI:
```bash
railway redeploy --service twenty-volt-github
```

### Checking Service Health

```bash
# Health endpoint
curl https://voltcrm.up.railway.app/healthz

# Client config (tests full stack)
curl https://voltcrm.up.railway.app/client-config
```

### Backup Considerations

- **Database**: Railway Postgres has automatic backups (Pro plan)
- **Object Storage**: Consider external backup for critical files
- **Configuration**: All config is in code (`railway.toml`) or Railway variables

---

## Security Notes

1. **Never commit secrets** - All secrets are in Railway environment variables
2. **Environment isolation** - Each environment has separate databases and storage
3. **HTTPS only** - Railway automatically provisions SSL certificates
4. **Internal networking** - Services communicate via `*.railway.internal` DNS

---

## Contact & Resources

- **Railway Docs**: https://docs.railway.com
- **Twenty Docs**: https://docs.twenty.com
- **Upstream Repo**: https://github.com/twentyhq/twenty
