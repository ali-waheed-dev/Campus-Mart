# Architecture

The App Router serves public pages and workspace pages from `src/app/`. Client components handle interactive filters, forms and live stock; server components call data helpers. The public product API and stock route live under `src/app/api/products/`. Server actions are organized with workspace routes. Prisma's PostgreSQL adapter is initialized in `src/lib/db.ts`; database relations are in `prisma/schema.prisma`.

Credentials authentication is integrated through Auth.js (`src/auth.ts`, `src/app/api/auth/`). Image URLs are stored in `ProductImage`; an external binary storage service was not established by this collection. The app uses reservations and pickup rather than an online payment flow. Diagram represents code structure, not deployment topology.

