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

## Admin login

Use the Email/Password user you created in Firebase Authentication.

## What this shop can do

- Browse clothes, umbrellas, bags, and daily items
- Add to cart and checkout with pickup or delivery
- Reserve stock on website checkout, then deduct it after Viber payment is confirmed
- Show Viber payment instructions
- Track an order with order code + phone
- Switch English / Myanmar labels
- Admin can add or hide products, receive or correct stock, view stock history, confirm payments, pack orders, record shop sales, and edit shop settings

Cart stays in this browser. Products, stock, orders, settings, and stock history are saved in Firestore.

See `FIREBASE_NOTES.md` for the Firebase console steps, including where to paste `firestore.rules`.
