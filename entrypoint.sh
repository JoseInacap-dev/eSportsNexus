#!/bin/sh
set -eu

# Asegurar permisos sobre /app/media por si hay un volumen montado
if [ "$(id -u)" = "0" ] && [ -d /app/media ]; then
    chown -R appuser:appgroup /app/media 2>/dev/null || true
fi

EMBEDDED_PG=0

# Si NO hay DATABASE_URL externa, levantamos PostgreSQL integrado dentro de este
# mismo contenedor (modo todo-en-uno: Base de datos + Backend + Frontend).
if [ -z "${DATABASE_URL:-}" ]; then
    PGDATA="${PGDATA:-/var/lib/postgresql/data}"
    POSTGRES_DB="${POSTGRES_DB:-esportsnexus}"
    POSTGRES_USER="${POSTGRES_USER:-esportsnexus}"
    POSTGRES_PASSWORD="${POSTGRES_PASSWORD:-esportsnexus_secret}"
    PG_PORT="${POSTGRES_PORT:-5432}"

    PG_BIN="$(dirname "$(find /usr/lib/postgresql -name initdb | sort -V | tail -n 1)")"
    if [ -z "$PG_BIN" ] || [ ! -x "$PG_BIN/initdb" ]; then
        echo "ERROR: No se encontraron los binarios de PostgreSQL." >&2
        exit 1
    fi

    mkdir -p "$PGDATA" /var/run/postgresql
    chown -R postgres:postgres "$PGDATA" /var/run/postgresql
    chmod 700 "$PGDATA"

    if [ ! -s "$PGDATA/PG_VERSION" ]; then
        echo "==> Inicializando clúster PostgreSQL interno en ${PGDATA}..."
        PWFILE="$(mktemp)"
        printf '%s\n' "$POSTGRES_PASSWORD" > "$PWFILE"
        chown postgres:postgres "$PWFILE"
        chmod 600 "$PWFILE"

        gosu postgres "$PG_BIN/initdb" \
            -D "$PGDATA" \
            --encoding=UTF8 \
            --locale=C.UTF-8 \
            --username="$POSTGRES_USER" \
            --pwfile="$PWFILE" \
            --auth-local=trust \
            --auth-host=scram-sha-256

        rm -f "$PWFILE"
    fi

    echo "==> Iniciando PostgreSQL interno en 127.0.0.1:${PG_PORT}..."
    gosu postgres "$PG_BIN/pg_ctl" \
        -D "$PGDATA" \
        -l /tmp/postgresql.log \
        -o "-c listen_addresses='127.0.0.1' -c port=${PG_PORT} -c unix_socket_directories='/var/run/postgresql' -c shared_buffers=64MB -c work_mem=4MB -c maintenance_work_mem=32MB -c max_connections=25" \
        -w start

    DB_EXISTS="$(gosu postgres "$PG_BIN/psql" -h /var/run/postgresql -p "$PG_PORT" -U "$POSTGRES_USER" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${POSTGRES_DB}'")"
    if [ "$DB_EXISTS" != "1" ]; then
        echo "==> Creando base de datos ${POSTGRES_DB}..."
        gosu postgres "$PG_BIN/createdb" -h /var/run/postgresql -p "$PG_PORT" -U "$POSTGRES_USER" -O "$POSTGRES_USER" "$POSTGRES_DB"
    fi

    DATABASE_URL="postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@127.0.0.1:${PG_PORT}/${POSTGRES_DB}"
    export DATABASE_URL
    EMBEDDED_PG=1
else
    case "$DATABASE_URL" in
        postgres://*|postgresql://*)
            echo "==> Esperando a que PostgreSQL externo esté disponible..."
            gosu appuser python - <<'EOF'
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

# Generar DJANGO_SECRET_KEY compartida entre workers si no se configuró
if [ -z "${DJANGO_SECRET_KEY:-}" ]; then
    SECRET_DIR="/tmp"
    if [ -n "${PGDATA:-}" ] && [ -d "$PGDATA" ]; then
        SECRET_DIR="$PGDATA"
    fi
    SECRET_FILE="${SECRET_DIR}/.django_secret_key"
    if [ ! -s "$SECRET_FILE" ]; then
        python -c "import secrets; print(secrets.token_urlsafe(50))" > "$SECRET_FILE"
        chmod 600 "$SECRET_FILE"
    fi
    DJANGO_SECRET_KEY="$(cat "$SECRET_FILE")"
    export DJANGO_SECRET_KEY
fi

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
    echo "==> Aplicando migraciones de base de datos..."
    gosu appuser python manage.py migrate --noinput
fi

if [ "${RUN_SEED:-true}" = "true" ]; then
    echo "==> Ejecutando seed inicial (si aplica) y fix_logos..."
    gosu appuser python manage.py seed_data
fi

if [ "$EMBEDDED_PG" = "1" ]; then
    cleanup() {
        echo "==> Deteniendo Gunicorn y PostgreSQL interno..."
        if [ -n "${APP_PID:-}" ] && kill -0 "$APP_PID" 2>/dev/null; then
            kill -TERM "$APP_PID"
            wait "$APP_PID" || true
        fi
        gosu postgres "$PG_BIN/pg_ctl" -D "$PGDATA" -m fast -w stop || true
        exit 0
    }
    trap cleanup INT TERM

    gosu appuser "$@" &
    APP_PID=$!
    wait "$APP_PID"
else
    exec gosu appuser "$@"
fi
