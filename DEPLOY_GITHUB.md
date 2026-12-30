# Deploy this shop to GitHub and make it run online

This shop already has a GitHub repo:

`https://github.com/thaungnaingsoe/ChanStore`

GitHub stores the code. GitHub Pages can run the website online.

Do **not** upload the `.env` file. That file stays only on your computer.

## Part 1. Put the latest code on GitHub

Open the terminal in this folder:

```bash
cd /Users/thaungnaingsoe/daily-accessories-shop
```

Check the files:

```bash
git status
```

Save the latest shop files:

```bash
git add .
git commit -m "Add Admin and Worker login"
```

If GitHub asks you to sign in:

```bash
gh auth login
```

Send the code to GitHub:

```bash
git push origin main
```

Open the repo and check that the files are there:

```bash
open https://github.com/thaungnaingsoe/ChanStore
```

## Part 2. Make the website run on GitHub Pages

GitHub Pages needs a built website, not the VS Code files.

### 1. Set the website folder name

This repo is named `ChanStore`, so the online address will be:

`https://thaungnaingsoe.github.io/ChanStore/`

In `vite.config.ts`, set:

```ts
base: '/ChanStore/',
```

In `src/App.tsx`, give React Router the same folder name:

```ts
createBrowserRouter(routes, { basename: '/ChanStore' })
```

### 2. Add the GitHub Pages workflow

Create this file: `.github/workflows/deploy.yml`

The workflow will:

1. Install the shop
2. Build the shop
3. Copy `index.html` to `404.html` so page refresh works
4. Publish the `dist` folder to GitHub Pages

The build must also receive the Firebase values. GitHub cannot read your local `.env` file.

### 3. Add Firebase values to GitHub

1. Open `https://github.com/thaungnaingsoe/ChanStore`
2. Click **Settings**
3. Click **Secrets and variables**
4. Click **Actions**
5. Click **New repository secret**
6. Add these 6 secrets, using the same names and values from your `.env` file:

```text
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

### 4. Turn on GitHub Pages

1. Open the repo **Settings**
2. Click **Pages**
3. Under **Build and deployment**, set **Source** to **GitHub Actions**

### 5. Push again so GitHub can publish

```bash
git add .
git commit -m "Add GitHub Pages deploy"
git push origin main
```

Then open:

```text
https://github.com/thaungnaingsoe/ChanStore/actions
```

Wait until the deploy job is green.

Then open the shop:

```text
https://thaungnaingsoe.github.io/ChanStore/
```

## Part 3. Allow the online shop to use Firebase

1. Open [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Open project `chanapp-c848c`
3. Open **Authentication > Settings > Authorized domains**
4. Add:

```text
thaungnaingsoe.github.io
```

5. Open **Firestore Database > Rules**, paste `firestore.rules`, then click **Publish**

## Local run commands

Use these when you want to run the shop on your computer:

```bash
cd /Users/thaungnaingsoe/daily-accessories-shop
npm install
npm run dev
```

Then open:

```text
http://localhost:5173
```

## Build commands

Use these to make the website files:

```bash
npm run build
npm run preview
```

`npm run build` creates the `dist` folder. GitHub Pages publishes that folder.
