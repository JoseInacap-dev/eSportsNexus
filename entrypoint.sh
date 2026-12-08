#!/bin/sh
set -eu

# Si DATABASE_URL apunta a PostgreSQL, esperar hasta que acepte conexiones.
if [ -n "${DATABASE_URL:-}" ]; then
    case "$DATABASE_URL" in
        postgres://*|postgresql://*)
            echo "Esperando a que PostgreSQL esté disponible..."
            python - <<'EOF'
import os
import sys
import time
import psycopg

dsn = os.environ["DATABASE_URL"]
for attempt in range(1, 31):
    try:
        with psycopg.connect(dsn, connect_timeout=3):
            break
    except Exception as exc:
        if attempt == 30:
            print(
                f"No se pudo conectar a PostgreSQL tras 30 intentos: {exc}",
                file=sys.stderr,
            )
            sys.exit(1)
        time.sleep(1)
EOF
            ;;
    esac
fi

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
    echo "Aplicando migraciones de base de datos..."
    python manage.py migrate --noinput
fi

if [ "${RUN_SEED:-true}" = "true" ]; then
    echo "Ejecutando seed inicial (si aplica) y fix_logos..."
    python manage.py seed_data
fi

exec "$@"
