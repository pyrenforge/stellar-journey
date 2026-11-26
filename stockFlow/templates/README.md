# StockFlow — Inventory, Order & Fulfillment

A responsive frontend demo using HTML5, CSS3, Bootstrap 5.3.3, Bootstrap Icons, JavaScript ES6, jQuery 3.7.1 and Jinja2. No React, TypeScript, Tailwind or frontend build framework. Django only serves templates, static assets and page routes. There are no business models, database operations, real authentication endpoints or backend business logic.

## Run locally

Use Python 3.10+ (3.12 recommended) in a virtual environment:

```bash
python -m venv .venv
# macOS / Linux
source .venv/bin/activate
# Windows PowerShell instead: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py check
python manage.py runserver
```

Open http://127.0.0.1:8000/. No database setup or migrations required. DEBUG defaults to true for local demo use. Configure DJANGO_SECRET_KEY, DJANGO_DEBUG and DJANGO_ALLOWED_HOSTS before any real Django deployment; use a production server and configure static asset serving separately.

## Hosting and source

Sites serves the static HTML export, not a Python runtime. `python scripts/build.py` renders the SAME Jinja2 templates into `dist/`, copies vendored assets, and creates `dist/source/StockFlow_Source.zip`. The live site and local Django version share all CSS and JavaScript. Source is downloadable from Help & resources or Settings. Django routes and static export routes are identical. Do not run the exported HTML via file://; use Django or an HTTP server with directory index support.

## Structure

- `stockflow/settings.py`: explicitly configured Django Jinja2 backend.
- `stockflow/jinja2.py`: Jinja2 environment with `static`, `page_url` and navigation globals.
- `stockflow/urls.py`: page-only routes and CSRF cookie initialization.
- `templates/base.html`, `components/`: reusable inheritance, navigation, footer, alerts, modal shell.
- `templates/dashboard/`, `products/`, `inventory/`, `orders/`, `fulfillment/`, `reports/`, `settings/`, `authentication/`: page templates.
- `static/js/mock-api.js`: isolated localStorage mock service and demo validation.
- `static/js/api.js`: centralized jQuery AJAX production adapter. Mock mode is the default.
- `static/js/common.js`: escaping, forms, tables, modals, notifications and shared helpers.
- `static/js/products.js`, `inventory.js`, `orders.js`, `dashboard.js`, `reports.js`: page features.
- `static/js/app.js`: delegated event handlers, navigation, settings and demo login.
- `static/css/style.css`, `responsive.css`: tokens, components, light/dark themes and responsive rules.
- `static/vendor/`: pinned Bootstrap, jQuery and Bootstrap Icons. Upstream license notices are retained in the distributed files. Google Fonts is optional; sans-serif fallback works offline.

## Working features

Dashboard metrics and SVG revenue chart derive from demo records. Inventory donut is computed from stock thresholds. Products support create/edit/details, SKU uniqueness, search, category filtering, column sorting, pagination and CSV export. Existing stock is adjusted through Inventory (not catalog editing), with mandatory reasons and a movement log.

Orders accept multiple items, combine repeated product lines, validate positive integer quantities and available stock, reserve stock at creation and calculate INR totals. Workflow: Pending → Processing → Fulfilled; Pending or Processing → Cancelled. Cancellation restores reserved stock once. Fulfilled and Cancelled are terminal. Order detail includes activity history. Demo mutations are rolled back if browser storage fails.

Inventory, orders and sales reports provide CSV export; date ranges apply to dated order/sales records, while inventory reports are explicitly current snapshots. Sales revenue means fulfilled order totals, including shipping and after discounts. Product-based inventory value uses current selling prices, not cost-based accounting valuation. Seeded stock values are present-day balances (past sample orders have already been accounted for).

## Demo business rules

- INR currency.
- Subtotal >= ₹2,000: 10% discount, rounded to paise.
- Discounted total < ₹1,000: ₹50 shipping; otherwise free.
- Positive whole-number order quantities only; no negative available stock.
- Manager: all demo actions. Operator: stock adjustments, orders and fulfillment; read-only catalog. Viewer: read-only business data. All roles can change their own demo profile and preferences. Navigation hides Fulfillment for Viewers and Reports for Operators; direct page URLs remain readable because roles are demo UI behavior, not authorization.
- Seed data uses dates relative to first initialization. Reset returns to a fresh workspace.

## Security and integration boundaries

Demo authentication is non-production: role switching is intentional, no password is collected, no real email is sent, and no JWT is stored. All data is browser-local under `stockflow-demo-v1`. It is not shared between devices or safe for sensitive information. Multi-tab changes use last-write-wins; the future backend must implement atomic inventory reservations, transactions and concurrency checks.

User values are escaped before HTML insertion. Notifications and errors use jQuery `.text()`. CSV cells neutralize formula prefixes. Form controls are labeled; modals use Bootstrap focus management; reduced-motion preferences are respected.

Django Jinja2 supplies `csrf_input`; base.html includes it as a hidden token. `ensure_csrf_cookie` and CsrfViewMiddleware are enabled. `api.js` reads the rendered token or csrftoken cookie and attaches X-CSRFToken to unsafe same-origin AJAX requests. Static exports contain no CSRF token and only use the mock adapter.

To integrate DRF, implement the documented routes in `api.js` (workspace snapshot, products, adjustments, orders, order status, profile and preferences), then switch its adapter mode from mock after server contracts are verified. This is a proposed API contract, not a working backend. Return JSON snapshots with products/orders/movements/profile/preferences and normalized error detail messages. Enforce permissions, server-side validation, pricing, immutable order line snapshots, and atomic stock consistency on the backend. For authenticated sessions, use secure HttpOnly session cookies and CSRF protection. If choosing JWT later, design secure token handling first rather than storing tokens in localStorage. Restrict origins and handle authentication expiry, pagination and server validation errors deliberately.

## Verification

```bash
python manage.py check
python tests/check_templates.py
node tests/mock-api.test.js
python scripts/build.py
```

Manual checks: create/edit a product, search/sort/paginate, adjust stock, reject negative stock, create a multi-line order, check the discount threshold and shipping threshold, cancel and verify restoration, advance fulfillment, export reports, switch roles, switch theme, view at mobile widths, and reset data.

## Glass theme and product deletion
The interface uses a simple fresh-white and mint palette with soft peach, sky-blue and lilac metric cards. `static/css/glass.css` contains the current theme overrides. Page entries, cards, table rows, charts, buttons and modals use brief one-shot or interaction-driven animations. There are no sliders, carousels or continuously animated backgrounds. Notification preference uses a plain checkbox. All animations respect reduced-motion preferences. Optional dark mode remains available.

Managers can delete products from table actions or product details after confirmation. Deletion hides a product from active catalog and inventory views, while retaining its record for historical orders. Pending/Processing orders must be completed or cancelled first. Recently deleted lets Managers restore the original SKU and stock balance. Operators and Viewers cannot delete or restore. Production adapter placeholders use DELETE /api/products/{id}/ and POST /api/products/{id}/restore/. The future backend must enforce equivalent rules and retention policies.

## Browser spatial interface
`static/css/spatial.css` creates a light, architectural environment using CSS only: an arched window, horizon and sculptural sphere behind floating frosted panels. Raised controls and layered shadows provide depth without WebGL, a headset or additional frameworks. `static/js/spatial.js` adds up to two degrees of pointer tilt to metric and fulfillment cards on fine-pointer devices. Form panels and tables stay stable. The top-bar Spatial motion button pauses motion and persists that preference separately from business data. Touch input and OS reduced-motion settings disable pointer tilt; reduced motion also disables entry animations. Existing page routes, demo state and workflows are unchanged.

## Aluminium finish
The latest visual layer is `static/css/aluminium.css`: cool silver surfaces, stronger text weights, colored object illustrations and custom scrollbars. The original local SVG illustrations in `static/images/objects/` represent products and navigation destinations; action controls retain their familiar interface symbols. Scrollbars use a metallic WebKit thumb and the standards-based Firefox color/width fallback. Light and dark palettes both avoid cream tones. Spatial motion behavior is unchanged.

## Comfortable iPhone-inspired sizing
`static/css/comfortable.css` increases the entire interface to a medium, readable scale: 15px body text, 14px tables and buttons, 16px inputs, 44px primary controls, a 272px desktop sidebar and a large rounded global search. At tablet/mobile widths the sidebar becomes a drawer and search stays visible in its own top-bar row. Metric cards and charts reflow instead of shrinking text. The style uses the system UI font, aluminium surfaces and existing object illustrations; this is a browser interface inspired by iPhone spacing, not an iOS app.

## Bright photographic background
The site uses `static/images/backgrounds/pavilion-4k.webp` (3840×2160, upscaled from the generated 1672×941 original). Lower-resolution WebP versions serve smaller, lower-density screens. The original PNG is retained in the source project. This is a photorealistic AI-generated architectural scene, not a camera photograph. `static/css/daylight.css` replaces procedural scenery, strengthens typography and protects reading contrast with opaque frosted panels.

Image creation: built-in image generation. Prompt: Bright airy minimalist modern glass pavilion overlooking a clear blue alpine lake and distant mountains in daylight; brushed silver aluminium frames, cool grey stone floor, natural sky, subtle reflections; wide calm composition for dashboard overlays, no cream cast, people, text or logos. The native generation was resized for 4K delivery and encoded as WebP.

## Inline page imagery and selection

The active design uses a plain silver background and a shared inline image inside each workspace page heading, not a full-screen wallpaper. `templates/components/page-image.html` renders `static/images/inline-workspace.webp`. Sidebar current routes carry `aria-current="page"`, a solid blue fill, white label and white edge marker; selected section tabs also have a solid blue state.

The inline asset was created using the built-in image generation tool. Prompt: “Plain minimal photorealistic still life for an inline inventory dashboard header: three white and silver shipping boxes and an aluminium clipboard on a light cool-grey desk, bright diffuse daylight, soft shadows, tiny blue detail, no scenery, text, logos or UI.” The historical pavilion assets are retained but no longer displayed.
