#!/usr/bin/env bash
# Start/stop a self-hosted Toolshop (the app under test) with Docker.
#   bash scripts/toolshop.sh up     start, seed the database, wait until web + API respond
#   bash scripts/toolshop.sh down   stop and remove everything (including the database)
# Then run the tests with TARGET=local.
set -euo pipefail
cd "$(dirname "$0")/../toolshop"

API=http://localhost:8091
WEB=http://localhost:4200

wait_for() { # url, label, max seconds
  local url=$1 label=$2 max=$3 i=0
  until curl -fs -o /dev/null "$url"; do
    i=$((i + 3))
    if (( i >= max )); then echo "✗ $label not ready after ${max}s ($url)"; docker compose logs --tail 40; exit 1; fi
    sleep 3
  done
  echo "✓ $label ready ($url)"
}

case "${1:-up}" in
  up)
    docker compose up -d --pull missing
    echo "Seeding database (retries until MariaDB accepts connections)…"
    for attempt in $(seq 1 20); do
      if docker compose exec -T laravel-api php artisan migrate:fresh --seed --force >/tmp/toolshop-seed.log 2>&1; then
        echo "✓ database seeded"; break
      fi
      if (( attempt == 20 )); then echo "✗ seeding failed"; tail -20 /tmp/toolshop-seed.log; exit 1; fi
      sleep 5
    done
    wait_for "$API/products" "API" 120
    wait_for "$WEB" "Web UI (Angular dev server compiles on first start)" 300
    ;;
  down)
    docker compose down -v
    ;;
  *)
    echo "usage: $0 up|down"; exit 2
    ;;
esac
