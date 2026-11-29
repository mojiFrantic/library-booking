# Library Reservation System

A library web app and REST API built with Django, Django REST Framework and PostgreSQL.
Readers browse and reserve books; staff manage the catalog and the desk.

## Features

- Catalog with search (PostgreSQL full-text), filters, sorting and pagination
- Soft delete for books, staff-only management and an activity log
- Reservations with pickup deadline, cancel, renew, check-out and return
- Row-level locking so the last copy can never be reserved twice
- Waitlist: the next reader is emailed and a copy is held for them
- Late fines with a cap, and reservations blocked until fines are settled
- Reviews and ratings with staff moderation, wishlist, similar books
- Staff dashboard (overdue loans, popular books, reservation stats)
- Token-authenticated REST API with Swagger docs served locally
- Captcha, rate limiting, role-based permissions

## Stack

Python 3.14, Django 6.1, DRF, PostgreSQL, Redis, Gunicorn, Nginx, WhiteNoise, Docker.

## Run locally

```bash
python -m venv venv
venv\Scripts\activate          # Linux/macOS: source venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env           # then edit the values
docker compose up -d           # PostgreSQL for development
python manage.py migrate
python manage.py setup_roles
python manage.py createsuperuser
python manage.py seed_books    # optional sample data
python manage.py runserver
```

- Site: http://127.0.0.1:8000
- API docs: http://127.0.0.1:8000/api/docs/

## Tests

```bash
pytest                 # or: python manage.py test
ruff check .
```

The suite includes real multi-threaded concurrency tests for reservations.

## Deploy with Docker

```bash
cp .env.prod.example .env.prod   # fill in secrets and your domain
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
docker compose --env-file .env.prod -f docker-compose.prod.yml exec web python manage.py setup_roles
docker compose --env-file .env.prod -f docker-compose.prod.yml exec web python manage.py createsuperuser
```

A `scheduler` container runs `expire_reservations` every 5 minutes.

## Roles

| Role | Can do |
|---|---|
| Customer | Browse, reserve, review, wishlist, join waitlists |
| Staff | Everything above plus catalog management, check-out/in, fines, moderation |
| Admin | Same as Staff |