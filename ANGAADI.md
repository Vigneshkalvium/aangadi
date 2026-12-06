# Angaadi by BasicBuilds

Angaadi has six independent demo shops in one Next.js app. The demos use the
existing SheFits storefront components and styles for the home, catalogue,
product detail, shopping bag, and checkout. The shop slug supplies the
catalogue, photos, and order options. Each shop admin also uses the SheFits
Store Studio sign-in, navigation, and overview. Reset demo is available on
the overview and settings pages. The showcase is at
`/angaadi`. Set `ANGAADI_HOME=true` to serve it at the host root as well.

| Shop | Storefront | Admin |
| --- | --- | --- |
| Toys | `/toys` | `/toys/admin` |
| Bakery | `/bakery` | `/bakery/admin` |
| Plants | `/plants` | `/plants/admin` |
| Men’s wear | `/mens-wear` | `/mens-wear/admin` |
| Women’s clothing | `/womens-wear` | `/womens-wear/admin` |
| Gifts and hampers | `/hampers` | `/hampers/admin` |

The initial catalogues are in `src/lib/angaadi/seed.ts`. The approved
BasicBuilds icon and 24 generated product images are in `public/angaadi`.

## Run locally

Use Node 22.13 or newer and install dependencies with `npm ci`. Without backend
credentials, the public storefronts use the bundled sample catalogue. To try
admin edits, uploads, and resets locally, run this loopback development preview.

```sh
export ANGAADI_LOCAL_PASSWORD="$(openssl rand -hex 24)"
printf 'Local demo password %s\n' "$ANGAADI_LOCAL_PASSWORD"
ANGAADI_HOME=true ANGAADI_LOCAL_DEMO=true npm run dev:local
```

Use the password printed by your terminal. You can also set a password of at
least 32 characters in the ignored `.env.local` file. Visit
`http://127.0.0.1:3000/toys/admin`. With local preview enabled, catalogue changes
are persisted in an ignored SQLite file under `work/angaadi-local` and are
visible to separate browser sessions. Reset restores only the current shop.
The local login is disabled in a production build.

## Run with a shared Supabase database

1. Create a dedicated Supabase project for the demos. Configure its
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and
   `SUPABASE_SECRET_KEY` using `.env.example`. Keep the secret server-side.
2. Apply the existing SheFits migration (it supplies the shared session
   infrastructure and photo bucket), then apply
   `supabase/migrations/202612070001_angaadi.sql` with the Supabase CLI or SQL
   editor. Follow `SUPABASE.md` to provision the demo owner and grant the
   server-managed admin role. Note the user's UUID in Supabase Auth.
3. Seed the six original catalogues and grant this owner membership in all six.

   ```sh
   node --env-file=.env.local --import tsx scripts/angaadi-seed.ts OWNER_UUID
   ```

   Omit the UUID to seed without granting membership. Re-running the seed
   preserves existing catalogues and reset baselines. To grant access to an
   individual shop, assign only that shop in `angaadi_memberships`, using a
   workspace-approved admin account.
4. Restart and verify the six storefront and admin routes. Browser clients
   access the catalogue through Next.js. Supabase restricts direct table access,
   and write and reset operations share a per-shop transaction lock. Reset
   restores the baseline categories, products, stock, prices, options and image
   references without modifying users, memberships, or another shop.

Public order previews are enabled by default. Set `ANGAADI_DEMO_WHATSAPP` to a
BasicBuilds-controlled international number in digits only to add an explicit
Open in WhatsApp action.

## Deploy to demo.basicbuilds.in

Deploy the app to a Next.js host with server support, such as the existing
SheFits hosting setup if appropriate. Set the dedicated Supabase variables above,
`ANGAADI_HOME=true` and `NEXT_PUBLIC_SITE_URL=https://demo.basicbuilds.in`. Leave
local demo variables unset. Before public deployment, resolve any framework
advisories and verify the production configuration against the demo project.

Add `demo.basicbuilds.in` as a custom domain on the new deployment. Copy the
DNS record type and target from the hosting provider into the DNS zone for
`basicbuilds.in`. Wait for the host to verify the domain and issue TLS. Test
`https://demo.basicbuilds.in/`, `/toys`, `/bakery` and `/toys/admin`. The
existing company site keeps its existing DNS records.

## Checks

```sh
npm run typecheck
node --import tsx --test tests/*.test.ts
npm run build
```
