# Decisions

## 2026-11-14 — Admin edits the JSON catalog in place

Decision: the admin dashboard reads and writes `src/data/*.json` through `src/lib/data/json-file.ts`, validates forms with Zod, and revalidates the storefront layout after each server action.

Reason: the template has no database yet and must stay cloneable. One writer keeps the mock layer replaceable later, while mtime-cached reads and atomic temporary-file renames avoid partial files and stale bundles.

Trade-off: writes assume one local process, and the files remain the deployment source of truth. Multi-instance hosting requires moving the same repository interface to a database.

## 2026-11-14 — Storefront becomes dynamic for admin freshness

Decision: the storefront layout is `force-dynamic`; catalog reads stay server-side and client components request product summaries from `/api/products`.

Reason: admin edits must appear without a rebuild, and the filesystem catalog must never enter a client bundle. Server rendering keeps product pages fast while the small client hook rebuilds cart and wishlist totals from the same API.

Trade-off: storefront responses lose static caching. The pages are still streamed, images stay lazy, and the catalog read is cheap.

## 2026-11-14 — Motion is progressive enhancement

Decision: one client controller (`ScrollMotion`) adds reveal, parallax, and deferred-rendering behavior to marked elements. CSS owns the visual states, and `prefers-reduced-motion` preserves the static page.

Reason: the template needs editorial motion without shipping a large animation runtime or hiding content from users who decline motion.

Trade-off: the controller rescans on DOM mutations, so dynamic lists must keep using semantic section and card markup.

## 2026-11-12 — Imagery behind a single provider seam

Decision: every storefront image comes from `src/lib/images/getImage.ts`. During this phase it returns one shared dummy photo, and the shared `ImageFrame` renders it with `object-fit: contain` over a blurred, zoomed copy of the same source.

Reason: cloning the template or moving to Cloudinary, ImageKit or a local CDN should require editing one helper rather than every component. The contain-plus-blur treatment keeps arbitrary aspect ratios intact instead of cropping product photography.

Trade-off: each frame renders a sharp image plus a blurred CSS background from the same URL, so providers must keep one stable, cacheable URL per asset; the browser then serves the repeated frames from cache instead of refetching.

## 2026-11-12 — Third theme built as a gallery-grade storefront

Decision: add `v3` "Nocturne" beside the existing themes rather than replacing them, and drive its look from a dark-first brand layer with an automatic `prefers-color-scheme: light` variant.

Reason: the template must prove that radically different art direction ships from the same shared pages and data. Keeping the earlier themes preserves a non-destructive choice, while the light variant keeps the theme usable for owners who prefer a paper catalog.

Trade-off: Nocturne overrides more shared classes than v1 or v2, so future shared markup changes must be rechecked against its overrides.

## 2026-10-19 — Multiple UIs in one Next.js app

Decision: keep one Next.js app and one shared backend, place each storefront design in `src/ui/<theme-id>/`, and select it at build time through the `ui` alias driven by `UI_THEME`.

Reason: every UI shares the same route handlers, repository helpers, data, cart and checkout logic, while only one theme's components and CSS are compiled. Deleting a theme folder needs no registry update, and a clone with one remaining theme works with plain `npm run dev`.

Trade-off: switching themes requires a server restart, two dev servers cannot share the same `.next` directory, and themes that diverge structurally own their page overrides.

## 2026-10-19 — Browser state through external stores

Decision: read `localStorage` for cart, wishlist, user and mock orders through `useSyncExternalStore` snapshots instead of state initializers or mount effects.

Reason: the server snapshot stays stable during hydration, saved browser data is applied after hydration, and storage changes across tabs can refresh the UI without React hydration mismatches.
