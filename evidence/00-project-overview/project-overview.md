# CampusMart

University marketplace for browsing products and stores, reserving items for campus pickup, and managing buyer, vendor and admin workspaces. Source: `src/app/`, `src/lib/marketplace.ts`, `src/lib/orders.ts`, `prisma/schema.prisma`.

Next.js App Router and React provide the interface; TypeScript covers application code. Prisma uses the PostgreSQL adapter in `src/lib/db.ts`. The configured database was reachable in the read-only metadata and test runs; a previous sandbox connection attempt failed. Auth.js is present for credentials authentication (`src/auth.ts`); no authentication security assessment was collected. Roles are defined in `UserRole`. Product images are represented by URL strings in `ProductImage.url`.

See the package inventory and test results for observed versions and checks. Current worktree contains pre-existing changes; evidence describes the observed state, not a clean release.

