
#!/usr/bin/env bash
set -Eeuo pipefail

# Use configured project path or detect it automatically
ROOT="${PROJECT_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
cd "$ROOT"

TIMESTAMP="$(date +%Y-%m-%d_%H-%M-%S)"
BACKUP_DIR="$ROOT/backups/$TIMESTAMP"

mkdir -p "$BACKUP_DIR"

echo "Starting backup: $TIMESTAMP"

# Task Manager PostgreSQL
echo "Backing up Task Manager database..."
docker compose -p project exec -T task-manager-db sh -c \
  'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' \
  > "$BACKUP_DIR/task-manager.sql"

# Piwigo MariaDB
echo "Backing up Piwigo database..."
docker compose -p project exec -T piwigo-db sh -c '
  export MYSQL_PWD="${MYSQL_PASSWORD:-${MARIADB_PASSWORD:-}}"
  DUMP=$(command -v mariadb-dump || command -v mysqldump)
  "$DUMP" --single-transaction -u"$MYSQL_USER" "$MYSQL_DATABASE"
' > "$BACKUP_DIR/piwigo.sql"

# Authentik PostgreSQL
echo "Backing up Authentik database..."
docker compose -p auth -f auth/compose.yml exec -T postgresql sh -c \
  'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' \
  > "$BACKUP_DIR/authentik.sql"

# Archive persistent Docker volumes
archive_volume() {
  local volume="$1"
  local filename="$2"

  echo "Archiving $volume..."

  MSYS_NO_PATHCONV=1 docker run --rm \
    -v "$volume:/data:ro" \
    alpine:3.20 \
    tar czf - -C /data . \
    > "$BACKUP_DIR/$filename"
}

archive_volume project_piwigo-config piwigo-config.tar.gz
archive_volume project_piwigo-photos piwigo-photos.tar.gz
archive_volume project_beszel-data beszel-data.tar.gz

# Preserve environment files for recovery
mkdir -p "$BACKUP_DIR/secrets"
cp .env "$BACKUP_DIR/secrets/root.env"
cp auth/.env "$BACKUP_DIR/secrets/auth.env"

echo "Backup completed successfully!"
echo "Location: $BACKUP_DIR"
