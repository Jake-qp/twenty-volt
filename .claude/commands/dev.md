---
allowed-tools: Bash, Read
argument-hint: [start|stop|status]
description: Start local development environment (databases + servers)
model: haiku
---

# Local Development Environment

Start, stop, or check the status of the local VoltCRM development environment.

## Usage

- `/project:dev` or `/project:dev start` - Start everything
- `/project:dev stop` - Stop all services
- `/project:dev status` - Check what's running

## What This Does

1. **Databases**: Starts Postgres and Redis via Docker
2. **Backend**: Starts NestJS server on port 3000
3. **Frontend**: Starts Vite dev server on port 3001

## Workflow

### Step 1: Run the dev script

Run the appropriate command based on the user's request:

```bash
./scripts/dev.sh ${argument:-start}
```

### Step 2: Verify services

After starting, verify all services are running:

```bash
curl -s http://localhost:3000/healthz
curl -s -o /dev/null -w "%{http_code}" http://localhost:3001
```

### Step 3: Report to user

Tell the user:
- What services are running
- URLs to access the app
- How to log in (click Continue with pre-filled email)

## Troubleshooting

If services fail to start:

1. **Docker not running**: Tell user to start Docker Desktop
2. **Port in use**: Check what's using the port with `lsof -i :3000` or `lsof -i :3001`
3. **Backend crash**: Check `/tmp/voltcrm-backend.log`
4. **Frontend crash**: Check `/tmp/voltcrm-frontend.log`

## URLs

- Frontend: http://localhost:3001
- Backend: http://localhost:3000
- GraphQL Playground: http://localhost:3000/graphql
