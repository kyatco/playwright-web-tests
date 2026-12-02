#!/usr/bin/env bash
# Start/stop a self-hosted Toolshop (the app under test) with Docker.
#   bash scripts/toolshop.sh up     start, seed the database, wait until web + API respond
#   bash scripts/toolshop.sh down   stop and remove everything (including the database)
# Then run the tests with TARGET=local.
set -Eeuo pipefail
SCRIPT="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
cd "$(dirname "$0")/../toolshop"

API=http://localhost:8091
WEB=http://localhost:4200

# On failure, print diagnostics. In GitHub Actions they're also emitted as error annotations,
# which are visible on the run page (and via the public API) without opening the logs.
on_error() {
  local line=$1 code=$2
  set +e; trap - ERR # never let diagnostics themselves abort
  local ps logs
  ps=$(docker compose ps -a 2>&1 | tail -n 10)
  logs=$(docker compose logs --no-color --tail 15 2>&1 | tail -n 40)
  echo "✗ toolshop.sh failed at line $line (exit $code)"; echo "$ps"; echo "$logs"
  if [[ -n "${GITHUB_ACTIONS:-}" ]]; then
    enc() { local s=${1//'%'/'%25'}; s=${s//$'\n'/'%0A'}; echo "${s//$'\r'/}"; }
    echo "::error title=toolshop.sh failed (line $line, exit $code)::$(enc "$(sed -n "${line}p" "$SCRIPT" | sed "s/^ *//")")"
    echo "::error title=Toolshop containers::$(enc "$ps")"
    echo "::error title=Toolshop logs (tail)::$(enc "$logs")"
  fi
  exit "$code"
}
trap 'on_error $LINENO $?' ERR

wait_for() { # url, label, max seconds
  local url=$1 label=$2 max=$3 i=0
  until curl -fs -o /dev/null "$url"; do
    i=$((i + 3))
    if (( i >= max )); then echo "✗ $label not ready after ${max}s ($url)"; false; fi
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
      if (( attempt == 20 )); then echo "✗ seeding failed"; tail -20 /tmp/toolshop-seed.log; false; fi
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
