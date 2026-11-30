#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "Created .env from .env.example"
fi

export SPRING_PROFILES_ACTIVE=demo
export DEMO_PASSWORD="${DEMO_PASSWORD:-DemoPass123!}"
export BOOTSTRAP_ADMIN_PASSWORD="${BOOTSTRAP_ADMIN_PASSWORD:-$DEMO_PASSWORD}"

echo "Starting ClinicSlot (demo)..."
docker compose up --build -d

echo ""
echo "UI:       http://localhost/"
echo "API:      http://localhost:8080/actuator/health"
echo "Demo:     admin / registrar / doctor1 / patient1"
echo "Password: $DEMO_PASSWORD"
echo "Stop:     ./scripts/stop.sh"
