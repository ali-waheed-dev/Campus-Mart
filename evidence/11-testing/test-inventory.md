# Test inventory

`prisma/marketplace.test.ts` contains three database checks for the documented dataset, listing relationships and order totals. `prisma/public-marketplace.test.ts` contains four public catalogue, detail, search and vendor discovery tests. `prisma/reservation-concurrency.test.ts` was not run: it writes fixtures and requires a dedicated test database. No production writes were authorized. TypeScript was run with incremental output disabled to avoid writing outside evidence.

The first sandbox DB attempts failed to connect. Retried with approved network access; see results. Tests reflect the database at execution time.

