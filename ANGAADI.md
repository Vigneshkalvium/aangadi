# Angaadi by BasicBuilds

Angaadi has six independent demo shops in one Next.js app. The demos use the
existing SheFits storefront components and styles for the home, catalogue,
product detail, shopping bag, and checkout. The shop slug supplies the
catalogue, photos, and order options. Each shop admin also uses the SheFits
Store Studio sign-in, navigation, and overview. Reset demo is available on
the overview and settings pages. The same showcase is available at `/`,
`/angaadi`, and `/angadi`.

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
ANGAADI_LOCAL_DEMO=true npm run dev:local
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

Use Cloudflare Containers on a Workers Paid account. The Worker forwards
traffic to the standalone Next.js server, which runs the existing Node.js
admin proxy and native `sharp` image validation. Run these steps from the
repository root with Node.js 24 and a running Docker engine.

1. Run `npm ci` and provision the dedicated Supabase project using the steps
   above. In `wrangler.jsonc`, fill in the public Supabase URL and
   publishable key under `images.base.build_vars`. Set the bucket name if it differs from
   `catalog`. Set `NEXT_PUBLIC_SITE_URL` there before building if your
   intended public domain differs from `https://demo.basicbuilds.in`.
2. Create a private `.cloudflare-secrets.json` file with a
   `SUPABASE_SECRET_KEY` property containing the dedicated demo project's
   server key. This file is ignored by Git and excluded from the Docker
   build. Add `ANGAADI_DEMO_WHATSAPP` to the same file if the demos should show
   an Open in WhatsApp action. `STORE_WHATSAPP_NUMBER` is an optional fallback
   for the legacy SheFits checkout.
3. To preview in Cloudflare's local runtime, enter those same values in the
   ignored `.dev.vars` file as `KEY=value` lines and run
   `npm run cloudflare:preview`.
4. Check the target account, then deploy with the secrets in the first
   Worker version.

   ```sh
   npx wrangler login
   npx wrangler whoami
   npm run cloudflare:deploy -- --secrets-file .cloudflare-secrets.json
   ```

5. Open the `workers.dev` URL printed by Wrangler. Check `/`, `/toys`,
   `/bakery` and `/toys/admin`. Sign in with the seeded shop owner, upload a
   product photo and prepare a storefront order. Allow time for Cloudflare
   to provision the container after its first deployment.
6. If `basicbuilds.in` is an active zone in the same Cloudflare account, open
   the Angaadi Worker and add `demo.basicbuilds.in` under **Settings →
   Domains & Routes → Add → Custom Domain**. Cloudflare creates the DNS record
   and TLS certificate for that hostname. Repeat the storefront, admin and
   checkout checks on the custom domain.

## Checks

```sh
npm run typecheck
node --import tsx --test tests/*.test.ts
npm run build
```
