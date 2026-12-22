# CampusMart

CampusMart is a university marketplace built with Next.js App Router, React, TypeScript, Tailwind CSS, Prisma and PostgreSQL. It includes a public storefront, catalogue, vendor directory, help centre, and buyer, vendor and admin workspaces.

## Getting started

Use Node.js 24 (the project was verified with 24.11.0) and npm 11.

Follow the local PostgreSQL setup below before starting the application. Open [http://localhost:3000](http://localhost:3000).

## Commands

~~~bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run start
node scripts/check-routes.mjs
~~~

Run the route checker after building. It starts a production server on port 3199 and stops it when finished.

## Design

The visual system uses navy `#101B32`, ivory `#F5F1E8`, electric blue `#315EFA`, and sage `#247A5A`. Geist typography is loaded locally through next/font. Shared spacing, borders, responsive grids, and component styles live in `src/app/globals.css`.

Product photographs are illustrative Unsplash images stored in `public/images`. The second gallery view illustrates the product category and may depict a different item. Local assets allow the preview to work without an external image service. Remote Unsplash image support is configured in `next.config.ts`.

## Routes

- `/`
- `/products`, `/products/[id]`
- `/categories/[...path]` (for example `/categories/books`)
- `/vendors`, `/vendors/[slug]`
- `/help`, `/help/[...slug]` (for example `/help/safety`)
- `/login`, `/register`
- `/account`, `/account/orders`, `/account/orders/[orderId]`, `/account/wishlist`
- `/vendor/dashboard`, `/vendor/products`, `/vendor/products/new`, `/vendor/products/[id]/edit`, `/vendor/orders`
- `/admin`, `/admin/vendors`, `/admin/reports`

## Application workspaces

The project includes buyer, vendor and administrator workspaces. Buyer cart and checkout routes, wishlist actions, review actions and vendor administration files are present in the current working tree. Their end-to-end behavior requires workflow verification. See [CAMPUSMART_PROGRESS.md](CAMPUSMART_PROGRESS.md) for current verification status.

See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for architecture and [PART1_PROGRESS.md](PART1_PROGRESS.md) for verification and future work.

## Local PostgreSQL setup

Install Docker Desktop and start it before running the following PowerShell commands. The Compose database uses host port 5433 and a persistent volume.

~~~powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm ci
docker compose up -d --wait
npm run db:generate
npm run db:deploy
npm run dev
~~~

Configure the local values in `.env` before starting. The Compose database is exposed on port 5433. An existing PowerShell environment variable takes precedence over `.env`; confirm the intended database is selected before migrations or seeds. Existing databases do not need reseeding. For a fresh local database only, use `npm run db:seed`.

For local schema development, use `npm run db:migrate -- --name your_change`. To stop PostgreSQL while retaining its data, run `docker compose stop`.

The marketplace schema and seed are available through Prisma. See [PART2_PROGRESS.md](PART2_PROGRESS.md) for the historical database setup and verification.

## Public marketplace data

The homepage, catalogue, product details, categories, vendor directory and storefronts now read from PostgreSQL through `src/lib/marketplace.ts`. Set the local `DATABASE_URL` before starting the app. Public catalogue tests can be run with `npx tsx --test prisma/public-marketplace.test.ts`.

See [PART3_PROGRESS.md](PART3_PROGRESS.md) for the completed and outstanding work.
