# Firebase setup notes

The webpage now reads Firebase config from `.env` and saves products, stock, and orders in Firestore.

## Files in this project

- `.env` — your Firebase web app values. Do not share this file.
- `src/lib/firebase.ts` — connects the app with those values
- `firestore.rules` — starter security rules for this shop
- `firebase.json` — tells Firebase CLI where the rules file is

## What you still do in the Firebase website

1. Open [https://console.firebase.google.com/](https://console.firebase.google.com/) and open project `chanapp-c848c`.
2. Open **Build > Firestore Database**. If there is no database yet, click **Create database**.
3. Open the **Rules** tab, paste the contents of `firestore.rules`, then click **Publish**. The latest rules also allow `settings` and `stockHistory`. If you skip this, checkout can still work, but Settings save and stock history need the new rules.
4. Open **Build > Authentication > Sign-in method** and enable **Email/Password**.
5. Open **Authentication > Users** and add the admin email and password you will use on `/admin/login`.

## Check that Firebase save works

1. Open the shop and confirm products appear.
2. In Firebase Console, open Firestore and look for a `products` collection.
3. Place a test order or change stock in Admin > Inventory.
4. Confirm the same `products` or `orders` document changed.
5. Close the browser, open the app again, and confirm the data is still there.

## Not in this step

- No real payment system is added yet.
- Viber screenshot payment stays a manual shop process.
- The starter Firestore rules are for first testing. Tighten them before a real public shop.
