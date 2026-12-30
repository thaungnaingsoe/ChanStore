# Firebase setup notes

The webpage now reads Firebase config from `.env` and saves products, stock, and orders in Firestore.

## Files in this project

- `.env` — your Firebase web app values. Do not share this file.
- `src/lib/firebase.ts` — connects the app with those values
- `firestore.rules` — security rules for this shop
- `firebase.json` — tells Firebase CLI where the rules file is

## What you still do in the Firebase website

1. Open [https://console.firebase.google.com/](https://console.firebase.google.com/) and open project `chanapp-c848c`.
2. Open **Build > Firestore Database**. If there is no database yet, click **Create database**.
3. Open **Build > Authentication > Sign-in method** and enable **Email/Password**.
4. Open **Authentication > Users** and add the admin email and password.
5. Open **Build > Firestore Database > Rules**, paste the latest contents of `firestore.rules`, then click **Publish**. These rules separate Admin and Worker. Website checkout still needs to update reserved stock.
6. Open the shop, go to **Admin login**, sign in with the admin email, then click **Make this account the Admin**. Do this once.
7. In **Authentication > Users**, add the worker email and password. Copy that worker **User UID**.
8. Sign in as Admin, open **Admin > Staff**, paste the worker UID and email, choose **Worker**, then save.
9. Sign in with **Worker login**. The worker should see **Work results** only, not the admin dashboard.

## How to log in

- Admin: open the shop, click **Admin login**, then enter the admin email and password.
- Worker: open the shop, click **Worker login**, then enter the worker email and password.
- If a Worker account opens Admin login, the shop blocks the admin dashboard and sends that person to work results.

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
