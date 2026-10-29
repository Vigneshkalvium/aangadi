# SheFits Supabase setup

The app now uses Supabase for the catalogue, settings, owner authentication, server-side sessions and product images. Firebase emulator credentials do not sign in to Supabase. Cloudinary is not required. The customer design and WhatsApp flow remain unchanged.

## Connect the project

1. In the Supabase SQL Editor, run `supabase/migrations/202610290001_catalog.sql`. This creates product/category/settings tables, private session tables, database constraints and the public `catalog` image bucket. Use the default bucket name unless you also adjust the SQL.
2. In Project Settings → API Keys / Connect, copy the Project URL and publishable key. Put these in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_SERVER_ONLY_SECRET_KEY
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=catalog
NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000
SHEFITS_DEMO_MODE=false
```

The server-only secret key (or legacy `service_role` key) must stay in `.env.local` / hosting secrets, never in chat, Git, or a `NEXT_PUBLIC_` variable. A `postgresql://...` connection string is not the API URL or API key. No database password is needed by this application.

3. Create an owner using the create-only provisioning script. Set `SUPABASE_ADMIN_EMAIL` and a unique `SUPABASE_ADMIN_PASSWORD` of 12+ characters in `.env.local`, then run `npm run admin:grant`. Remove the password variable afterwards. Alternatively create the Auth user in the dashboard and set its **app_metadata** role to `admin` through a trusted admin API. User metadata cannot grant access. Do not reuse the emulator password `admin123`.
4. Disable public signup in Supabase Auth if the project is only used by store administrators. The app has no customer registration requirement.
5. Import the existing local catalogue using `npm run catalog:import-firebase -- work/supabase-migration-TIMESTAMP/manifest.json`, or import the bundled 16 samples with `npm run catalog:import-samples`. Import scripts preserve existing records and settings. Use the backup import first if you want current store settings and custom edits. Failed imports can be rerun; an interrupted upload may leave an unused image that needs review.
6. Restart the application after configuration/seed. In production run `npm run build -- --webpack` then `npm start`, or configure equivalent commands with your hosting provider. Never build into the same `.next` directory while an old production server is running.
7. Sign in with the new Supabase admin email, verify categories/products/settings, upload an image, hide/unhide a sample, and validate checkout. No WhatsApp message is sent automatically.

The local backup created for this migration is `work/supabase-migration-1793250411460/manifest.json` (32 products, 10 categories including archives, settings, and 47 image files). After adding keys and applying the schema, run `npm run catalog:import-firebase -- work/supabase-migration-1793250411460/manifest.json` to preserve the existing catalogue.

Run `npm run supabase:check` after connecting to check table availability, public-key isolation and the image bucket.

## Access design

- Tables have RLS enabled and **no direct anon/authenticated grants**. All catalogue access goes through the Next.js server with a server-only Supabase secret.
- Admin mutations require a current owner account, an opaque HttpOnly/SameSite=Strict session cookie and a same-origin request. Session token hashes are stored in the database; roles/bans are rechecked against Supabase Auth. Logout deletes the server-side session.
- Product slugs are unique and category foreign keys prevent deleting linked categories, including concurrent operations.
- Login attempts are limited to 10 per account per 15-minute window. The application stores only a hash of the normalized email in its attempt table. Supabase Auth limits also apply.
- Public image bucket contents are intentionally public. Never upload private documents there. Only the server uploads; no browser write policies are added.
- Uploads validate image contents and create WebP images up to 1400×1800 at quality 80. Actual file size varies with the image.
- Catalogue queries explicitly page beyond the API's default row cap. Storefront display still supports Load More.
- Removed image references enter a cleanup queue transactionally. `npm run images:cleanup` processes unreferenced queued objects older than 24 hours. Avoid reusing a removed image URL while cleanup runs; choose a new upload instead. Unsaved uploads are not automatically purged.

## Validation and limits

The schema is tested against a disposable local PostgreSQL database with mock Supabase `auth` and `storage` schemas. This validates SQL constraints, access grants/RLS isolation and rate-limit functions; it does not certify Supabase's live Auth or Storage integration. The live acceptance test requires your project keys and applied schema.

`SHEFITS_DEMO_MODE=true` is for local sample previews only when Supabase connection credentials are incomplete. Admin sign-in is disabled until all Supabase connection variables are configured. It is not a fallback for cloud connection errors.

The former Firebase scripts/configuration remain for backup and rollback, not the running app. Do not deploy Firebase keys. Existing Firebase sessions become invalid. Existing customer bags may need unavailable/old items removed or re-added after migrating image URLs. Back up data before changing databases and keep the emulator export until live verification passes.

Free-plan allowances are not guarantees of availability or permanently free operation. Monitor database, storage, transfer and hosting usage separately.
