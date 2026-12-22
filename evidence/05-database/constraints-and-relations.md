# Relations and constraints

Source: `prisma/schema.prisma`. Schema index and key definitions are listed in `index-inventory.csv`. Relation declarations and referential actions:

- `Vendor`: `owner       User         @relation(fields: [ownerId], references: [id], onDelete: Restrict)`
- `Category`: `parent    Category?  @relation("CategoryTree", fields: [parentId], references: [id], onDelete: Restrict)`
- `Category`: `children  Category[] @relation("CategoryTree")`
- `Product`: `vendor      Vendor        @relation(fields: [vendorId], references: [id], onDelete: Restrict)`
- `Product`: `category    Category      @relation(fields: [categoryId], references: [id], onDelete: Restrict)`
- `ProductImage`: `product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)`
- `Order`: `buyer      User        @relation(fields: [buyerId], references: [id], onDelete: Restrict)`
- `OrderItem`: `order          Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)`
- `OrderItem`: `product        Product @relation(fields: [productId], references: [id], onDelete: Restrict)`
- `Review`: `product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)`
- `Review`: `user      User     @relation(fields: [userId], references: [id], onDelete: Restrict)`
- `WishlistItem`: `user      User    @relation(fields: [userId], references: [id], onDelete: Cascade)`
- `WishlistItem`: `product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)`
- `Cart`: `user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)`
- `CartItem`: `cart      Cart     @relation(fields: [cartId], references: [id], onDelete: Cascade)`
- `CartItem`: `product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)`

The baseline `02-existing-indexes.txt` records the database indexes at collection time; it is historical evidence.

