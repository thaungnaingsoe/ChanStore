# Daily Accessories Shop

This is the webpage for the shop. Products, stock, and orders are saved in Firebase Firestore.

## Open in VS Code

1. Open VS Code.
2. Choose **File > Open Folder**.
3. Open this folder: `/Users/thaungnaingsoe/daily-accessories-shop`
4. Open the terminal in VS Code: **Terminal > New Terminal**
5. Run:

```bash
npm install
npm run dev
```

6. Open the local address shown in the terminal, usually `http://localhost:5173`

## Admin login and Worker login

There are two logins:

- **Admin login** (`/admin/login`): Admin sees all shop data: dashboard, products, inventory, orders, shop sale, staff, and settings.
- **Worker login** (`/worker/login`): Worker can sign in, but only sees work results. The admin dashboard, sales totals, and stock screens stay hidden.

First-time setup:

1. Publish the latest `firestore.rules`.
2. Open **Admin login**, sign in with the admin Firebase user, and click **Make this account the Admin**.
3. Create the worker user in Firebase Authentication and copy the User UID.
4. In **Admin > Staff**, save that UID as Worker.
5. Open **Worker login** and sign in with the worker email.

## What this shop can do

- Browse clothes, umbrellas, bags, and daily items
- Add to cart and checkout with pickup or delivery
- Reserve stock on website checkout, then deduct it after Viber payment is confirmed
- Show Viber payment instructions
- Track an order with order code + phone
- Switch English / Myanmar labels
- Admin can add or hide products, receive or correct stock, view stock history, confirm payments, pack orders, record shop sales, manage staff roles, and edit shop settings
- Worker can sign in and view paid or finished order results only

Cart stays in this browser. Products, stock, orders, settings, and stock history are saved in Firestore.

See `FIREBASE_NOTES.md` for the Firebase console steps, including where to paste `firestore.rules`.

See `DEPLOY_GITHUB.md` for the GitHub commands to upload the code and run the shop online.
