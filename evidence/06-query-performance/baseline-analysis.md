# Historical Neon query plans

Source: `database-performance-evidence/`, files last modified 2026-12-21 18:38:27 local. The six originals are preserved in `05-database/baseline/`; individual plan copies are adjacent. These are single observed runs, not comparative benchmarks.

| Plan | Execution | Observations |
|---|---:|---|
| Product | 1.861 ms | Category sequential scan returned 16 rows against estimate 410; bitmap index/heap on Product_categoryId_status_idx returned 0 rows; top-N and quicksort observed. Top-level shared hits 6, reads 3. |
| Vendor | 7.413 ms | Vendor sequential scan returned one row; Product_vendorId_idx bitmap scan returned 40 rows versus estimate 39; quicksort. Top-level shared reads 43. |
| Order | 4.994 ms | Order sequential scan in init plan; bitmap scan on Order_buyerId_createdAt_idx returned 12 versus estimate 11; quicksort. Top-level shared hit 1, read 14. |

See raw plans for planning time, loop counts and buffer details. Estimates can differ from actual rows. No join node was observed in these three plans. Small tables may favor scans. No index experiment or before/after improvement was measured; no production indexes were created.

