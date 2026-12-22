# Rendering strategies

Evidence: route exports in the adjacent references and historical production route output in `12-build/build-output.txt`. Classification is for the observed build, not a guarantee about every request.

| Route | Strategy | Source | Reason |
|---|---|---|---|
| / | ISR, 60 s | `src/app/(marketing)/page.tsx` | Public landing data |
| /products | ISR shell, 60 s; client search | `src/app/(shop)/products/page.tsx`, `src/components/catalogue-results.tsx` | Shared shell with interactive filters |
| /products/[id] | On-demand ISR, 60 s | `src/app/(shop)/products/[id]/page.tsx` | Public product pages generated on demand |
| /vendors/[slug] | On-demand ISR, 60 s | `src/app/(shop)/vendors/[slug]/page.tsx` | Public store pages |
| /categories/[...path] | On-demand ISR, 60 s | `src/app/(shop)/categories/[...path]/page.tsx` | Category path pages |
| /vendors | Dynamic SSR | `src/app/(shop)/vendors/page.tsx` | Explicit force-dynamic |
| /help, /help/[...slug] | Static / generated paths | `src/app/(shop)/help/` | dynamic=error; slug params generated |
| /login, /register | Static build output with Suspense | `src/app/(auth)/` | Forms hydrate on client |
| /account/…, /vendor/…, /admin/… | Dynamic SSR | `src/app/(workspace)/` layouts | Request-specific workspaces |
| /cart, /checkout, /checkout/confirmation | Dynamic | `src/app/(shop)/` | Request-specific shopping flow |
| /products/[id]/reviews | Dynamic streaming boundary | `src/app/(streams)/products/[id]/reviews/page.tsx:6` | Suspense fallback while reviews load |
| /api/products/[id]/stock | Dynamic handler | `src/app/api/products/[id]/stock/route.ts` | Live stock requests |

Client rendering also occurs in `src/components/live-stock.tsx` and catalogue results. The source references list explicit exports and Suspense usage.

