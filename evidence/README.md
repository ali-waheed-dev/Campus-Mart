# CampusMart report evidence

Collection date: 2026-12-21T19:13:17.5117647+05:00 (local). This package documents the observed working tree and configured database. It is not a release certification.

## Inventory

- `00-project-overview/dependencies.json` — Project and package inventory.
- `00-project-overview/npm-scripts.json` — Project and package inventory.
- `00-project-overview/project-overview.md` — Project and package inventory.
- `00-project-overview/technology-versions.txt` — Project and package inventory.
- `01-architecture/architecture-diagram.mmd` — Architecture description or diagram.
- `01-architecture/architecture.md` — Architecture description or diagram.
- `02-app-folder-structure/app-folder-tree.txt` — App route tree and explanation.
- `02-app-folder-structure/route-explanations.md` — App route tree and explanation.
- `03-rendering-strategy/rendering-source-references.txt` — Rendering evidence.
- `03-rendering-strategy/rendering-strategy.md` — Rendering evidence.
- `04-server-client-boundaries/component-boundaries.csv` — Component boundary inventory.
- `04-server-client-boundaries/component-boundaries.md` — Component boundary inventory.
- `05-database/baseline/01-database-info.txt` — Schema, relations, indexes or database metadata.
- `05-database/baseline/02-existing-indexes.txt` — Schema, relations, indexes or database metadata.
- `05-database/baseline/03-table-statistics.txt` — Schema, relations, indexes or database metadata.
- `05-database/baseline/04-product-query-plan.txt` — Schema, relations, indexes or database metadata.
- `05-database/baseline/05-vendor-query-plan.txt` — Schema, relations, indexes or database metadata.
- `05-database/baseline/06-order-query-plan.txt` — Schema, relations, indexes or database metadata.
- `05-database/constraints-and-relations.md` — Schema, relations, indexes or database metadata.
- `05-database/er-diagram.mmd` — Schema, relations, indexes or database metadata.
- `05-database/index-inventory.csv` — Schema, relations, indexes or database metadata.
- `05-database/live-database-metadata.json` — Schema, relations, indexes or database metadata.
- `05-database/schema-summary.md` — Schema, relations, indexes or database metadata.
- `06-query-performance/baseline-analysis.md` — Historical query plans and interpretation.
- `06-query-performance/explain-order.txt` — Historical query plans and interpretation.
- `06-query-performance/explain-product.txt` — Historical query plans and interpretation.
- `06-query-performance/explain-vendor.txt` — Historical query plans and interpretation.
- `07-n-plus-one-analysis/n-plus-one-analysis.md` — Static query pattern analysis.
- `07-n-plus-one-analysis/suspected-query-patterns.csv` — Static query pattern analysis.
- `08-lighthouse/lighthouse-results.json` — Lighthouse availability.
- `08-lighthouse/lighthouse-summary.md` — Lighthouse availability.
- `09-bundle-analysis/bundle-analysis.md` — Existing bundle file sizes.
- `09-bundle-analysis/bundle-output.txt` — Existing bundle file sizes.
- `10-security/security-audit.md` — Audit collection status.
- `10-security/security-checklist.csv` — Audit collection status.
- `11-testing/test-inventory.md` — Test inventory and command output.
- `11-testing/test-results.txt` — Test inventory and command output.
- `12-build/build-output.txt` — Historical build evidence.
- `12-build/build-report.md` — Historical build evidence.
- `13-limitations/known-limitations.md` — Known limitations.
- `14-individual-contributions/contribution-input-required.md` — Team input template.
- `README.md` — Evidence index.

## Collected

Source and package inventories, route and rendering references, schema and live read-only table counts and migration metadata, historical Neon plans, static query patterns, existing chunk sizes, test logs and historical build output. The baseline files were copied without altering their originals. Database metadata was collected in a read-only transaction at the timestamp in the JSON.

## Not collected

Lighthouse scores (no installed CLI found), runtime query counts, per-route compressed JavaScript sizes, a fresh build, screenshots, and security audit evidence. The concurrency test was not run because it writes fixtures. The existing build log has no recorded exit code. See the individual reports for details.

## Commands and outcomes

- `node node_modules/typescript/bin/tsc --noEmit --incremental false`: passed.
- `npm run lint`: failed, one error and six warnings.
- `npm run test:db`: 3 passed after network retry.
- `npx tsx --test prisma/public-marketplace.test.ts`: 4 passed after network retry.
- Read-only PostgreSQL metadata queries: succeeded; table counts and migration status in `05-database/live-database-metadata.json`.
- Existing build and performance files were read; no new build was run.

## Team input

Confirm names and actual contributions in `14-individual-contributions/contribution-input-required.md`. Do not infer individual contributions from this evidence. No production data was modified by this collection.
