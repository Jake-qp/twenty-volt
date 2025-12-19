#!/bin/bash
# VoltCRM Local Development Startup Script
# Usage: ./scripts/dev.sh [start|stop|status]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get script directory and project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_ROOT"

print_status() {
    echo -e "${BLUE}[$1]${NC} $2"
}

print_success() {
    echo -e "${GREEN}[OK]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker Desktop first."
        exit 1
    fi
    print_success "Docker is running"
}

start_databases() {
    print_status "DB" "Starting Postgres and Redis..."
    docker compose -f docker-compose.dev.yml up -d

    # Wait for databases to be healthy
    print_status "DB" "Waiting for databases to be healthy..."
    local max_attempts=30
    local attempt=0

    while [ $attempt -lt $max_attempts ]; do
        if docker compose -f docker-compose.dev.yml ps | grep -q "healthy"; then
            print_success "Databases are healthy"
            return 0
        fi
        attempt=$((attempt + 1))
        sleep 1
    done

    print_warning "Database health check timed out, but continuing..."
}

stop_databases() {
    print_status "DB" "Stopping databases..."
    docker compose -f docker-compose.dev.yml down
    print_success "Databases stopped"
}

check_backend() {
    curl -s http://localhost:3000/healthz > /dev/null 2>&1
}

check_frontend() {
    curl -s -o /dev/null -w "%{http_code}" http://localhost:3001 2>/dev/null | grep -q "200"
}

start_backend() {
    if check_backend; then
        print_success "Backend already running on port 3000"
        return 0
    fi

    print_status "API" "Starting backend server..."

    # Increase file descriptor limit to prevent EMFILE errors
    ulimit -n 65536 2>/dev/null || true

    # Start backend in background
    cd "$PROJECT_ROOT"
    nohup npx nx run twenty-server:start > /tmp/voltcrm-backend.log 2>&1 &

    # Wait for backend to be ready
    local max_attempts=60
    local attempt=0

    while [ $attempt -lt $max_attempts ]; do
        if check_backend; then
            print_success "Backend running on http://localhost:3000"
            return 0
        fi
        attempt=$((attempt + 1))
        sleep 1
    done

    print_error "Backend failed to start. Check /tmp/voltcrm-backend.log"
    return 1
}

start_frontend() {
    if check_frontend; then
        print_success "Frontend already running on port 3001"
        return 0
    fi

    print_status "UI" "Starting frontend server..."

    # Start frontend in background with --force to clear cache
    cd "$PROJECT_ROOT/packages/twenty-front"
    nohup npx vite --port 3001 --force > /tmp/voltcrm-frontend.log 2>&1 &

    # Wait for frontend to be ready
    local max_attempts=30
    local attempt=0

    while [ $attempt -lt $max_attempts ]; do
        if check_frontend; then
            print_success "Frontend running on http://localhost:3001"
            return 0
        fi
        attempt=$((attempt + 1))
        sleep 1
    done

    print_error "Frontend failed to start. Check /tmp/voltcrm-frontend.log"
    return 1
}

stop_servers() {
    print_status "STOP" "Stopping servers..."

    # Kill any running vite processes for this project
    pkill -f "vite.*3001" 2>/dev/null || true

    # Kill any running nest processes
    pkill -f "nest start --watch" 2>/dev/null || true

    print_success "Servers stopped"
}

show_status() {
    echo ""
    echo "=== VoltCRM Local Dev Status ==="
    echo ""

    # Check Docker
    if docker info > /dev/null 2>&1; then
        print_success "Docker: Running"
    else
        print_error "Docker: Not running"
    fi

    # Check databases
    if docker compose -f docker-compose.dev.yml ps 2>/dev/null | grep -q "Up"; then
        print_success "Databases: Running"
    else
        print_error "Databases: Not running"
    fi

    # Check backend
    if check_backend; then
        print_success "Backend: http://localhost:3000"
    else
        print_error "Backend: Not running"
    fi

    # Check frontend
    if check_frontend; then
        print_success "Frontend: http://localhost:3001"
    else
        print_error "Frontend: Not running"
    fi

    echo ""
}

start_all() {
    echo ""
    echo "=========================================="
    echo "   VoltCRM Local Development Startup"
    echo "=========================================="
    echo ""

    check_docker
    start_databases
    start_backend
    start_frontend

    echo ""
    echo "=========================================="
    echo -e "   ${GREEN}All services ready!${NC}"
    echo "=========================================="
    echo ""
    echo "   Frontend: http://localhost:3001"
    echo "   Backend:  http://localhost:3000"
    echo "   GraphQL:  http://localhost:3000/graphql"
    echo ""
    echo "   Login: Click 'Continue' with pre-filled email"
    echo ""
    echo "   Logs:"
    echo "   - Backend:  /tmp/voltcrm-backend.log"
    echo "   - Frontend: /tmp/voltcrm-frontend.log"
    echo ""
}

stop_all() {
    echo ""
    echo "Stopping VoltCRM local development..."
    echo ""
    stop_servers
    stop_databases
    echo ""
    print_success "All services stopped"
    echo ""
}

# Main command handler
case "${1:-start}" in
    start)
        start_all
        ;;
    stop)
        stop_all
        ;;
    status)
        show_status
        ;;
    restart)
        stop_all
        start_all
        ;;
    *)
        echo "Usage: $0 [start|stop|status|restart]"
        echo ""
        echo "Commands:"
        echo "  start   - Start all services (default)"
        echo "  stop    - Stop all services"
        echo "  status  - Show status of all services"
        echo "  restart - Stop and start all services"
        exit 1
        ;;
esac
