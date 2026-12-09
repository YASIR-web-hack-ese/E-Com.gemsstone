#!/bin/sh
set -e

echo "Applying Django migrations..."
python manage.py migrate --noinput

echo "Seeding PostgreSQL database from extracted repository catalog..."
python manage.py seed_from_repo

echo "Starting Django REST server..."
exec gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 2
