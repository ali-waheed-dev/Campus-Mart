# Query patterns

Static inspection only: `src/lib/marketplace.ts:16` groups review ratings for a batch of products, rather than issuing one aggregation per product. The product list uses a relation select at lines 9 and 60. `src/lib/reports.ts:31` and `src/lib/orders.ts:51` use Promise.all for independent reads. The loop at `src/lib/orders.ts:141` warrants attention as work is performed per item; this is not a measured read N+1. Relation loading can issue multiple SQL statements depending on Prisma's strategy. No runtime SQL query counts were collected.

