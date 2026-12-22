# Marketplace database

PostgreSQL is managed through Prisma 7. The initial migration is in `prisma/migrations/202612180001_marketplace`.

| Model | Purpose |
| --- | --- |
| User | Marketplace profile and role label |
| Vendor | Storefront with an owner and status |
| Category | Nested categories through a parent relation and unique path |
| Product | Vendor listing with integer price in minor currency units |
| ProductImage | Ordered images for a listing |
| Order | Buyer order with status and total |
| OrderItem | Quantity and unit price recorded at order time |
| Review | Product review, unique per user and product |
| WishlistItem | User and product pair with a composite primary key |

Foreign keys restrict deletion of referenced marketplace records. Images, order items, reviews and wishlist entries cascade where their parent record is removed as defined in the schema. The seed uses Pakistani rupees with 100 paisa per rupee.

The schema currently covers marketplace data only. Session storage and credential fields are outside the implemented scope.
