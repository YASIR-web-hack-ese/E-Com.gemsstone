#!/usr/bin/env bash
# Render build script: runs once per deploy (env vars are available at build time).
set -o errexit

pip install --upgrade pip
pip install -r requirements.txt

python manage.py collectstatic --noinput

# Migrations must use Neon's DIRECT (non-pooler) connection: PgBouncer transaction
# mode does not play well with DDL / advisory locks. Falls back to DATABASE_URL.
if [ -n "${DIRECT_DATABASE_URL:-}" ]; then
  DATABASE_URL="$DIRECT_DATABASE_URL" python manage.py migrate --noinput
  DATABASE_URL="$DIRECT_DATABASE_URL" python manage.py seed_from_repo --if-empty
else
  python manage.py migrate --noinput
  python manage.py seed_from_repo --if-empty
fi
