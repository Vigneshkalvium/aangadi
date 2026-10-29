# SheFits Store Studio — owner setup

The portal uses Firebase Authentication, Firestore and Firebase Storage. It does not provide a local password bypass or public admin registration.

## Portal pages

- `/admin/login` — owner sign in, with a clear setup-pending state until Firebase is configured.
- `/admin` — catalogue counts, recently updated products, stock and featured summaries.
- `/admin/products` — searchable product table, category/status filters, visibility control, images, prices, variants and stock; add/edit/delete products.
- `/admin/categories` — image cards, search/status filters, women/kids/all-shopper collections, visibility, add/edit/delete; the backend blocks deleting categories that still contain products.
- `/admin/settings` — public store contact details, announcements and social link.

## Connect Firebase

1. Create/select the Firebase project, register a web app, and enable Email/Password Authentication. Create the owner account manually in Firebase Console. Add the local and production domains to authorized domains.
2. Create Firestore. Configure a Firebase Storage bucket only after reviewing its billing requirements; no billing or resources were activated by this implementation.
3. Fill `.env.local` using `.env.example`: NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, NEXT_PUBLIC_FIREBASE_PROJECT_ID, FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY and FIREBASE_STORAGE_BUCKET. Do not expose the service-account private key in chat, browser code or Git.
4. Keep `STORE_WHATSAPP_NUMBER=918300980318` for the requested WhatsApp destination. This environment override takes precedence over the public settings document.
5. Deploy `firestore.rules`, `firestore.indexes.json` and `storage.rules` using authenticated Firebase CLI against the intended project. The SDK rules deny direct browser database/storage access; trusted server handlers enforce admin authorization.
6. Run `npm run admin:grant -- owner@example.com` for the account created in step 1. This grants the admin custom claim and revokes earlier refresh tokens; sign in again.
7. Restart the app or rebuild for the deployment environment, then visit `/admin/login`.

## Start with your current sample products (optional)

After Firebase and Storage are configured, run:

```bash
npm run catalog:import-samples
```

This command uploads the approved reference images to the configured Firebase bucket and adds the six sample categories and 16 products. It skips existing documents with the same IDs and refuses conflicting slug reservations; it does not overwrite existing products. The script was created but has **not** been executed against Firebase. Storage uploads and Firestore operations use the project's billing/quota.

The imported items are illustrative. Review and replace names, descriptions, sample stock, prices and image rights before launch. Run the image cleanup tool if an interrupted import leaves unused uploads. After importing, restart locally or wait for the five-minute catalogue cache to refresh.

If importing is unnecessary, add a category first and create your real products in the portal. Sample mode automatically stops when a Firebase project ID is supplied, so the public store displays actual Firestore inventory.

## Before handing over to the owner

Test an authorized owner login and a normal/non-admin Firebase user. Verify product creation, slug collision checks, variant stock, price changes, image uploading/preservation, category disable/delete protection and logout. Confirm storefront updates and WhatsApp checkout with the intended business number. Real Firebase CRUD and image-upload checks remain pending project configuration; successful compilation is not proof of those integrations.

The admin portal never invents revenue or confirmed-order metrics. Opening WhatsApp does not automatically create an order record, reserve stock or decrement inventory.

## Checks performed for this update
TypeScript, ESLint, eight unit tests and 24 HTTP security/public-route checks pass. The production build passes with `npm run build -- --webpack`; the default Turbopack builder was blocked by this session's local socket restrictions. Browser review confirmed the branded setup-pending login and a 360px layout with no horizontal overflow. Authorized dashboard interaction, actual Firebase CRUD, image uploads and the optional import command still require the live project and were not claimed as tested.


## Local Firebase emulator setup (23 October 2026)

Local Firebase is now configured and seeded with 16 products, 6 categories, images, settings and test accounts. Admin sign-in and catalogue CRUD passed integration checks. See [LOCAL-FIREBASE.md](LOCAL-FIREBASE.md) for startup, data persistence and credentials location. Earlier production Firebase setup requirements still apply when deploying to cloud.
