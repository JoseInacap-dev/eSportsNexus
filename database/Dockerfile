# Contenedor dedicado de Base de Datos PostgreSQL 17 (portable a cualquier nube/VPS)
FROM postgres:17-alpine

ENV POSTGRES_DB=esportsnexus \
    POSTGRES_USER=esportsnexus \
    POSTGRES_INITDB_ARGS="--encoding=UTF8 --locale=C.UTF-8"

EXPOSE 5432

HEALTHCHECK --interval=5s --timeout=5s --retries=10 \
    CMD pg_isready -U "${POSTGRES_USER:-esportsnexus}" -d "${POSTGRES_DB:-esportsnexus}"
