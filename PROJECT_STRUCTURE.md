# Project structure

~~~text
src/
  app/
    (marketing)/             Homepage and public shell
    (shop)/                  Products, categories, vendors and help
    (auth)/                  Login and registration layout
    (workspace)/             Buyer, vendor and admin layouts and pages
    fonts/                   Local Geist font
    layout.tsx               Root document and metadata
    template.tsx             Route transition wrapper
    loading.tsx              Skeleton fallback
    error.tsx                Retryable route error
    global-error.tsx         Root error fallback
    not-found.tsx            Missing page
    globals.css              Design tokens and responsive styles
  components/                Shared UI and interactive controls
  lib/
    data.ts                  Typed products, categories, vendors, orders and reviews
    help.ts                  Help articles
    reports.ts               Sample monthly activity
public/images/               Local illustrative photography
scripts/check-routes.mjs     Production route smoke test
~~~

## Components

The shared UI includes branding, navigation, footer, search, breadcrumbs, product and vendor cards, category cards, grids, prices, ratings, skeletons, empty and error states. Catalogue controls use query parameters for search, filters, sorting and pagination. Client components handle the mobile menu, filter drawer, gallery, wishlist, quantity, reservation preview, and forms.

Dashboard layouts share navigation, profile headers, breadcrumbs, stat cards and tables. The reports preview uses Recharts. Custom styled components provide the small set of primitives needed for this design.

## Rendering and caching

The installed Next.js 16 App Router uses Server Components by default. The homepage and authentication shells can be prerendered. Pages reading search parameters render on demand. Client controls provide local interaction and URL navigation.

This version does not enable Cache Components. No persistent data cache is necessary for the in-process mock datasets. When database reads are introduced, choose explicit caching and revalidation per read. Public catalogue data can use static generation or timed revalidation where appropriate, while account-specific data should be rendered with the appropriate request context. Route handlers and Server Actions can be added alongside the relevant features.

The root template provides a short opacity transition on route segment changes. Reduced-motion preferences disable transitions.
