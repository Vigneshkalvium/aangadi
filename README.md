# Backend migration notice

The current application uses **Supabase**. Start with [SUPABASE.md](SUPABASE.md) for schema, environment, owner provisioning and catalogue import. Firebase instructions below are retained only for legacy emulator backup/rollback and do not configure the running app.

# SheFits Fashion

Next.js App Router / TypeScript / Tailwind CSS / shadcn-style Button (Radix Slot + CVA) / Firebase Admin / Firebase Auth / Zustand / React Hook Form + Zod.

## Current state

Implemented: responsive storefront, catalogue/category browsing, search/size/category filters, price/newest sorting, product gallery and available variant selection, persistent cart, server revalidation, checkout form, WhatsApp message preparation, admin session login, catalogue CRUD, categories, settings, validated image uploads, SEO metadata/sitemap/robots, cleanup tooling.

**Not yet activated or verified against live Firebase:** admin authentication, database CRUD, Storage uploads and live product checkout. The repository contains no real inventory or confirmed orders. The user-approved Stitch revision now provides a clearly labeled local sample catalogue, logo and reference photography; see the revision section below. Admin login still requires live Firebase setup.

## Local development

Use an active Node.js LTS meeting Next.js requirements (22 or newer recommended). Install dependencies with `npm ci`. Copy `.env.example` to `.env.local`, populate the values, and run `npm run dev`. Open http://127.0.0.1:3000 (or the port printed by Next).

`npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` provide local checks. Never treat compilation as proof of live integration.

## Firebase setup

1. Create/select a Firebase project and register a Web app. Copy Web config into NEXT_PUBLIC_FIREBASE_* values. Add localhost and the production domain to Authentication authorized domains.
2. Enable Email/Password in Authentication. Create the owner's user in Firebase Console. There is no public registration UI. Disable public sign-up using your project's Identity Platform controls where available; a Firebase user alone never grants admin access.
3. Create Firestore in the region appropriate for the store. Create a Storage bucket only after reviewing and approving billing. Firebase Storage requires a billing-linked Blaze plan: https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024 . Nothing in this repository activates billing.
4. Set server-only FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY and FIREBASE_STORAGE_BUCKET. Use a service identity restricted to required Firestore, Auth and Storage operations. Store credentials in `.env.local` locally and hosting secret settings in production; never commit service-account JSON or secrets. Private keys may contain literal escaped newlines.
5. Authenticate Firebase CLI locally and deploy rules/index configuration with `npx firebase-tools deploy --only firestore:rules,firestore:indexes,storage --project YOUR_PROJECT_ID`. This is an explicit deployment step, not performed automatically.
6. Run `npm run admin:grant -- owner@example.com` to grant the admin custom claim to the existing user. The script revokes prior refresh tokens; sign in again. Do not commit passwords. To revoke admin access, remove the claim and revoke refresh tokens via trusted Firebase tooling.
7. Start the application, log in at `/admin/login`, add categories (choose Women, Kids or All shoppers for navigation), add products with variants, then configure the real international-format WhatsApp number and store details in Settings. For India use 91 followed by the 10-digit business number, without + or spaces.

## Data and authorization

`products` and `categories` have unique slugs reserved transactionally under private `slugs` documents. Product variants have immutable IDs used in cart keys and integer available stock. Prices are INR values validated to two decimals. Existing variant IDs must remain unchanged during edits. `settings/public` contains only public store configuration. No customer/order collection is created.

Storefront queries run server-side with Firebase Admin SDK and return active products only when their category is active. The collection is capped at 500 active records for the agreed 50–200-product catalogue. Search/filter/sort operates on this compact catalogue in the browser; do not scale beyond the agreed size without revisiting queries/search. Catalogues are cached for five minutes and invalidated after admin mutations using stale-while-revalidate semantics. Checkout always bypasses the catalogue cache and rereads current products/categories/settings.

Firestore and Storage SDK access is denied by default, including for authenticated clients. Browser requests use protected Next.js routes. Firebase Admin bypasses rules, so every admin handler independently verifies the revocable session cookie and admin claim; hiding routes is never the permission boundary. Sessions are HttpOnly, SameSite Strict, Secure in production, expire after one day, and are issued only for a recent sign-in. Mutating handlers enforce same-origin requests. Firebase refresh credentials remain in memory and are signed out after session exchange. Logout removes the current browser session; revoke user sessions in Firebase for a global sign-out.

Product images use deliberate public download-token URLs: uploaded catalogue photos are public assets, not private storage. Uploads permit JPEG/PNG/WebP only, verify signatures against declared MIME, reject empty files and limit size to 4 MB. SVG is not accepted. Storage paths are random and never taken from user filenames. Do not use these uploads for sensitive documents. Production should have platform request rate limits and monitoring configured for public checkout traffic.

## WhatsApp ordering behavior

The cart stores product/variant IDs, display snapshots and quantities in localStorage. Name, phone and address stay in form memory and are sent only to the application to prepare the user's WhatsApp message, then included in the customer-selected WhatsApp link. They are not persisted in a database, analytics, logs or localStorage by the application. Treat the prepared URL as containing personal details; do not log request bodies/response URLs at the host.

The server revalidates active category/product status, variants, prices and stock. Changed prices update the bag and require review/resubmission. Unavailable lines block checkout and ask the user to edit the bag. The button prepares a message; the customer explicitly opens WhatsApp and taps Send. There is no delivery confirmation, stock reservation, automatic stock decrement or confirmed-order record. Opening WhatsApp keeps the cart intact. The store confirms availability, delivery and payment manually. Long carts may exceed practical browser/WhatsApp URL limits; use the provided copy-message fallback. Limit the cart to 40 distinct variants per checkout request.

## Image cleanup

Replacing/removing saved images or deleting catalogue entries queues their URLs in private `imageCleanup`. Run `npm run images:cleanup` from a trusted terminal during maintenance. It checks current product/category references before deletion and only deletes the configured bucket's `catalog/` paths. It also removes unreferenced uploads older than 24 hours to reconcile interrupted saves. Run cleanup while catalogue editing is paused to avoid a race with concurrent saves. Retain backups and test cleanup in staging first. No paid scheduled job is provisioned.

## Deployment to Vercel

1. Review hosting plan eligibility for a commercial client project: https://vercel.com/docs/plans . Do not assume Hobby is appropriate or that services stay free.
2. Import this folder as a Next.js project. Use `npm ci` and `npm run build`; keep the default Next.js output. Set all `.env.example` values in the hosting environment, including the HTTPS production NEXT_PUBLIC_SITE_URL.
3. Add the deployment/custom domain to Firebase Auth authorized domains. Use Node.js server runtime (Admin SDK is not an Edge integration).
4. Deploy to a staging preview, run the live acceptance checklist, then connect the approved production domain. This work has not provisioned infrastructure, enabled billing or published the site.
5. Set Firebase/Google Cloud budgets and alerts. Alerts are not spending caps. Monitor Firestore reads, image bandwidth, Storage operations, Next.js image optimization and hosting usage. No payment gateway or paid WhatsApp API is used.

## Required live acceptance before launch

- Upload the approved logo, genuine product/category photographs, accurate descriptions, prices and stock.
- Owner confirms delivery/return/exchange wording, privacy notice and any required business details; no policies or trust certifications are invented.
- Test an authorized admin, an ordinary Firebase user, signed-out requests and revoked sessions. Verify unauthorized GET/POST/DELETE/upload calls fail and SDK rules deny direct access.
- Create/edit/disable/delete categories and products; test duplicate slugs, category deletion protection, image preservation, rejected file types and cleanup.
- Test real Firestore products on 360px mobile and desktop; all filters, gallery, variants, zero stock and cart refresh.
- Change a price/stock while a cart is open. Confirm checkout detects the change.
- Test WhatsApp on Android/iOS and desktop: correct recipient, accents/ampersands/newlines, totals, address, copy fallback, no premature confirmation and cart remains saved.
- Run local checks and production build with deployment configuration. Inspect Firebase and hosting logs for integration errors without logging customer information.

## Scope

No customer accounts, payment gateway, shipping automation, tracking, coupon system, revenue metrics, order dashboard or WhatsApp Business API. Owner manually maintains stock after WhatsApp confirmations.

## Verification commands and limits

Run `npm run test:smoke` with the production server already running (`npm start` after `npm run build`). It verifies public pages, admin login redirects, unauthenticated API read/write/delete/upload denial, forged-cookie rejection and same-origin enforcement. Set SMOKE_BASE_URL to change the local test address. The smoke test does not mutate real store data.

Eight unit tests cover validation, message encoding, trusted catalogue values and stock/category/product checks. These tests do not replace the live acceptance checklist above. Production dependency audit was clean at implementation time; five high-severity audit entries remain in the development-only ESLint → fast-glob → micromatch → braces dependency chain, for which the registry did not provide a compatible patched braces release. Recheck `npm audit` before release. A pinned compatible gRPC override addresses the runtime Firebase dependency advisory.

Admin pages perform a preliminary signed-session check in Next.js Proxy before rendering. The protected layout, dashboard data read, and every admin API independently enforce revocation and the admin claim.

## Stitch design revision and sample catalogue

The storefront now follows the four user-supplied Stitch references from `stitch_shefits_whatsapp_commerce_platform`: home, shop, Aura product details and WhatsApp checkout. Reference photos, the reference logo, Noto Serif / Plus Jakarta Sans typography and Material Symbols are stored locally under `public/design`. Verify asset usage rights and replace illustrative content before commercial launch. Static reference sections were sanitized: no source scripts or external event handlers execute.

The user approved sample inventory. `.env.local` currently enables `SHEFITS_DEMO_MODE=true`. Six sample categories and 16 sample products live separately in `src/lib/sample-catalog.ts`; nothing is seeded to Firestore. A persistent preview label identifies the sample catalogue. The toggle only applies when no FIREBASE_PROJECT_ID is supplied, so a configured store never silently falls back to fake inventory. Sample checkout revalidates sample stock/prices and generates a copyable message, but deliberately returns no WhatsApp recipient URL. It does not send messages or save orders. Firebase admin remains protected and requires real setup.

To remove samples, set `SHEFITS_DEMO_MODE=false` and configure Firebase. Replace reference business details/marketing copy with approved store information. Reference review counts, certification claims, delivery guarantees, live staff status and dummy business phone were not adopted as verified facts. Existing source backup is kept outside the project under the chat workspace's work/shefits-before-stitch directory.

Run `npm run test:sample` with the local server running to verify sample pages, price revalidation, unavailable variants, message preparation and the absence of any sample WhatsApp recipient. Test customer fields are fictional and are not persisted by the application.

## WhatsApp destination update
The owner requested +91 8300980318 as the destination. Local STORE_WHATSAPP_NUMBER=918300980318 overrides store settings for catalogue links and checkout. After validating the details, prices and stock, Place Order via WhatsApp now opens the encoded message for that number directly; the customer still taps Send. The cart is retained and no order is marked confirmed. Sample inventory remains labeled, but an explicitly configured recipient now enables WhatsApp handoff even in sample mode. No test message was sent. Set the same environment variable on the deployment host to retain this destination.

## Store Studio admin portal update
The administration area now has a dedicated responsive studio layout, overview cards, recently updated products, product search/category/status filters, stock summaries, visibility controls, category image cards and improved product editing with automatic editable slug suggestions. Initial catalogue data is loaded only after server authorization. The Firebase setup-pending login is explicit, with no public registration or local authentication bypass. See ADMIN-SETUP.md for provisioning and the optional `catalog:import-samples` command. The command was not executed against a live project.


## Local Firebase emulator setup (23 October 2026)

Local Firebase is now configured and seeded with 16 products, 6 categories, images, settings and test accounts. Admin sign-in and catalogue CRUD passed integration checks. See [LOCAL-FIREBASE.md](LOCAL-FIREBASE.md) for startup, data persistence and credentials location. Earlier production Firebase setup requirements still apply when deploying to cloud.
