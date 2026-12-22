# Prisma schema

Source: `prisma/schema.prisma`. The following is the checked-in schema, including models, types, defaults and enums. Migration directories: 202612180001_marketplace, 20261218124200_add_auth_fields, 20261218220000_add_cart.

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

enum UserRole {
  BUYER
  VENDOR
  ADMIN
}

enum VendorStatus {
  PENDING
  APPROVED
  SUSPENDED
}

enum ProductStatus {
  DRAFT
  PUBLISHED
}

enum OrderStatus {
  RESERVED
  CONFIRMED
  COMPLETED
  CANCELLED
}

model User {
  id             String   @id @default(cuid())
  name           String
  email          String   @unique
  passwordHash   String?
  sessionVersion Int      @default(0)
  role           UserRole @default(BUYER)
  isActive       Boolean  @default(true)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  vendors  Vendor[]
  orders   Order[]
  reviews  Review[]
  wishlist WishlistItem[]
  cart     Cart?
}
model Vendor {
  id          String       @id @default(cuid())
  ownerId     String
  owner       User         @relation(fields: [ownerId], references: [id], onDelete: Restrict)
  slug        String       @unique
  name        String
  description String
  logo        String?
  coverImage  String?
  status      VendorStatus @default(PENDING)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  products    Product[]

  @@index([ownerId])
  @@index([status])
}

model Category {
  id        String     @id @default(cuid())
  parentId  String?
  parent    Category?  @relation("CategoryTree", fields: [parentId], references: [id], onDelete: Restrict)
  children  Category[] @relation("CategoryTree")
  name      String
  slug      String
  path      String     @unique
  createdAt DateTime   @default(now())
  products  Product[]

  @@index([parentId])
}

model Product {
  id          String        @id @default(cuid())
  vendorId    String
  vendor      Vendor        @relation(fields: [vendorId], references: [id], onDelete: Restrict)
  categoryId  String
  category    Category      @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  title       String
  slug        String        @unique
  description String
  priceCents  Int
  stock       Int
  status      ProductStatus @default(DRAFT)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
  images      ProductImage[]
  orderItems  OrderItem[]
  reviews     Review[]
  wishlist    WishlistItem[]
  cartItems   CartItem[]

  @@index([vendorId])
  @@index([categoryId, status])
}

model ProductImage {
  id        String  @id @default(cuid())
  productId String
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  url       String
  position  Int

  @@unique([productId, position])
}

model Order {
  id         String      @id @default(cuid())
  buyerId    String
  buyer      User        @relation(fields: [buyerId], references: [id], onDelete: Restrict)
  status     OrderStatus @default(RESERVED)
  totalCents Int
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt
  items      OrderItem[]

  @@index([buyerId, createdAt])
  @@index([status])
}

model OrderItem {
  id             String  @id @default(cuid())
  orderId        String
  order          Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId      String
  product        Product @relation(fields: [productId], references: [id], onDelete: Restrict)
  quantity       Int
  unitPriceCents Int

  @@index([orderId])
  @@index([productId])
}

model Review {
  id        String   @id @default(cuid())
  productId String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Restrict)
  rating    Int
  body      String
  createdAt DateTime @default(now())

  @@unique([productId, userId])
  @@index([userId])
}

model WishlistItem {
  userId    String
  productId String
  user      User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@id([userId, productId])
  @@index([productId])
}

model Cart {
  id        String     @id @default(cuid())
  userId    String     @unique
  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
  items     CartItem[]
}

model CartItem {
  id        String   @id @default(cuid())
  cartId    String
  cart      Cart     @relation(fields: [cartId], references: [id], onDelete: Cascade)
  productId String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  quantity  Int
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([cartId, productId])
  @@index([productId])
}
```

Read-only live metadata: `live-database-metadata.json`.

