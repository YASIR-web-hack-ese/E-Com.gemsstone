# SarvatoBhadra & Realvwr Luxury Gemstone & Jewellery Platform

## 1. Repository Audit & Refactoring Summary
This project consolidates and refactors two source repositories into a production-ready decoupled architecture:
- **`Gemstone-Website-Django`**: Used as the content, category, template description, testimonial, and photography source (`10` categories, `191` product images across `product-img/`, editorial banners, and customer review data). Legacy server-rendered templates, unused bootstrap CSS, and the empty 0-byte `db.sqlite3` were removed after extracting all assets.
- **`realvwr-scroll`**: Used as the 3D WebGI configurator engine and material/gemstone asset source (`3` `.glb` 3D ring models, `16` gemstone swatch PNGs, `4` precious metal swatch PNGs, and WebGI camera/material-variation logic). Legacy Parcel build artifacts and duplicate `.DS_Store` files were removed.

## 2. Architecture Overview
```text
├── backend/                          # Django 5 + Django REST Framework + PostgreSQL
│   ├── config/                       # Settings, WSGI/ASGI, root URLs
│   ├── api/                          # DRF views and serializers
│   ├── models/                       # Catalog model definitions
│   ├── services/                     # Catalog import and business services
│   ├── routes/                       # API URL routing
│   ├── catalog/                      # Django app registration, admin, migrations, command adapters
│   ├── db/                           # Extracted catalog JSON
│   ├── media/                        # Product images, swatches, 3D models, reviews
│   └── scripts/                      # Repository asset/content extraction
├── database/
│   ├── schema.sql                    # PostgreSQL schema export snapshot
│   └── seed.sql                      # Catalog data export snapshot
└── frontend/                         # Next.js 14 + TypeScript + Tailwind + Shadcn UI + React Query + WebGI
    ├── app/                          # Home, Shop, Product Detail (3D), Categories, Cart, Checkout
    ├── components/                   # Layout, UI primitives, Products, WebgiRingViewer, Cart, Checkout
    ├── services/                     # Typed Axios API service layers
    ├── hooks/                        # TanStack React Query hooks
    ├── store/                        # Session key & Cart UI context
    ├── types/                        # TypeScript interfaces aligned with DRF serializers
    ├── lib/                          # Axios client & Tailwind class helpers
    ├── utils/                        # Currency & asset URL formatters
    └── public/assets/                # Reused images, swatches, banners, and .glb 3D models
```

## 3. Single PostgreSQL Database
The application uses one PostgreSQL database, `sarvatobhadra_gems`. Django models and
migrations are the sole schema definition; the extracted JSON is imported into that
database by `seed_from_repo`. Product images, swatches, and 3D models remain files in
`backend/media` and are stored in the database as URL references.
`database/schema.sql` and `database/seed.sql` are export snapshots only; application
startup uses Django migrations and the catalog import command, not a second schema path.
Refresh the snapshots from the running database in a Bash-compatible shell:

```bash
docker compose exec -T db pg_dump -U postgres --no-owner --no-privileges --schema-only sarvatobhadra_gems > database/schema.sql
docker compose exec -T db pg_dump -U postgres --no-owner --no-privileges --data-only \
  --table=public.categories --table=public.gemstone_types --table=public.materials \
  --table=public.products --table=public.product_images --table=public.reviews \
  sarvatobhadra_gems > database/seed.sql
```

The extracted catalog contains:
- `categories` (`gemstones` | `jewellery`)
- `gemstone_types` (16 real gemstone swatches + Mohs hardness, crystal system, formula, WebGI key)
- `materials` (4 precious metals + purity + surcharge)
- `products` (68 SKUs derived from extracted templates & categorized image lots, with `supports_3d` & `model_3d_url`)
- `product_images` (191 image records linked to products)
- `reviews`
- `users` / `profiles`
- `carts` / `cart_items`
- `wishlists`
- `orders` / `order_items`
- `contacts`

## 4. Django REST API Endpoints (`/api/`)
- `GET /api/health/`
- `GET /api/categories/` & `GET /api/categories/<slug>/`
- `GET /api/products/` (supports `category`, `group`, `gemstone`, `material`, `min_price`, `max_price`, `featured`, `new_arrival`, `best_seller`, `supports_3d`, `q`, `sort`, `page`)
- `GET /api/products/<slug>/` (includes `images` + `related_products`)
- `GET /api/search/?q=...`
- `GET /api/gemstones/` & `GET /api/materials/`
- `GET|POST|PATCH|DELETE /api/cart/`
- `GET|POST|DELETE /api/wishlist/`
- `GET|POST /api/orders/`
- `GET|POST /api/reviews/`
- `POST /api/contact/`
- `POST /api/auth/register/`, `POST /api/auth/login/`, `GET /api/auth/me/`

## 5. Local Setup
From the repository root, start the database, backend, and frontend:
```bash
docker compose up --build -d
```
The backend applies migrations and imports `backend/db/extracted_catalog.json` at startup.
The PostgreSQL data is persisted in the `postgres_data` Docker volume. To repeat the
catalog import manually, run `docker compose exec backend python manage.py seed_from_repo`.
If the default host ports are already in use, set `POSTGRES_HOST_PORT`, `BACKEND_HOST_PORT`,
and `FRONTEND_HOST_PORT` to available ports before starting Compose. The defaults are
`5433`, `8001`, and `3001`; open `http://localhost:3001` when using the defaults.
