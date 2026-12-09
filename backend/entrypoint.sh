#!/bin/sh
set -e

echo "Applying Django migrations..."
python manage.py migrate --noinput

echo "Collecting static assets..."
python manage.py collectstatic --noinput

echo "Seeding PostgreSQL database if empty..."
python manage.py seed_from_repo --if-empty

echo "Starting Django REST server..."
exec gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --threads 4 --timeout 60 --access-logfile - --error-logfile -
