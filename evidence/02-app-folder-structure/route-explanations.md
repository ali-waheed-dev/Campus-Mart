# Route organization

The adjacent inventory lists actual files beneath `src/app`. Parenthesized groups organize routes without adding URL segments. `(marketing)` contains the home page; `(shop)` contains public browsing and checkout; `(auth)` contains login and registration; `(workspace)` contains account, vendor and admin areas; `(streams)` contains the reviews stream route.

Bracketed segments capture a parameter, `[...path]` captures one or more segments, and `[[...path]]` also matches the base route. Workspace catch-all pages select their subpage by path. `layout.tsx` wraps a route subtree; `page.tsx` renders a route; `route.ts` handles HTTP requests. Root loading, error, global-error, not-found and template files supply framework boundaries. See the tree for exact locations.

