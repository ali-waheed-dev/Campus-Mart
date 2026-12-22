# Component boundaries

CSV inventories explicit directives; absence of a directive alone does not prove a component is always server-only because client imports propagate the client boundary. Pages in `src/app/` are server components by default. `src/components/catalogue-results.tsx` uses router/search state and fetches results; `src/components/live-stock.tsx` polls stock with effects; `src/components/marketplace-viewer.tsx` holds viewer state. Workspace action modules marked `use server` expose server actions. `src/app/api/` contains route handlers. Server-rendered pages pass data to interactive components as props; client fetches use API responses.

