# SheFits local Firebase

Local Authentication, Firestore and Storage are configured for `demo-shefits-local`. No cloud Firebase project is required.

Admin: http://127.0.0.1:3000/admin
Emulator UI: http://127.0.0.1:4000

The seed includes 6 active churidar/nighty products, 4 active categories (Churidars, Nighties, Innerwear and Kids Wear), AI sample product images, store settings, an admin account and a non-admin account. The previous innerwear sample records are retained as hidden records. Login credentials are in the ignored `.env.local` file under `EMULATOR_ADMIN_*` and `EMULATOR_CUSTOMER_*`. These are local test accounts.

## Restart

In the project directory `/Users/vigneshangamuthu/Desktop/client projects/shefits`, run in one terminal:

```sh
npm run emulators:start
```

Then in a second terminal:

```sh
npm run dev:local
```

The saved Auth, Firestore and Storage data imports from `work/firebase-data`. Stop the emulators with Ctrl+C to export changes, or run `npm run emulators:export` while they are running. Do not run duplicate servers on the same ports.

To restore missing sample records and refresh local test accounts: `npm run emulators:seed`. Existing catalogue records are preserved.

## Verification

`npm run test:emulators` checks real admin sessions, non-admin denial, protected pages, direct Firestore access denial, image uploads, product creation and edits, duplicate categories, linked-category deletion protection, stock checks, visibility checks and logout. Temporary test records are cleaned up. `npm run images:cleanup` removes unused uploaded images.

Production build: `npm run build -- --webpack`, followed by `npm start`.

All emulator services bind to loopback. Emulator admin access is limited to local hostnames and the exact tunnel hostnames configured in EMULATOR_ADMIN_ALLOWED_HOSTS. Emulator login verifies passwords on the server and signs its session cookies using the server-only EMULATOR_SESSION_SECRET. Firebase emulator ports remain private on loopback. Changing the signing secret invalidates existing local sessions. Storefront images use a read-only application route.

## Production Firebase later

Stop the local app. Set both `FIREBASE_USE_EMULATORS` and `NEXT_PUBLIC_FIREBASE_USE_EMULATORS` to false, remove the three server emulator host variables, supply real Firebase web and Admin SDK configuration, deploy security rules, provision an admin claim, then rebuild. Local test data and test users are not automatically transferred to production.
