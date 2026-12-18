# Softnext BD Business System

## DEMO MODE (current): no server, no database
The site runs fully in the browser. Data is saved in this browser's localStorage (receipts in IndexedDB). Each browser/device has its own separate data.
- Not secure: the login is a demo role picker and anyone with the browser can read the data. Do not enter sensitive real data on a public URL yet.
- Download a backup often (Finance page, bottom). Clearing browser data deletes everything.
- Deploy on Vercel: import the repo, no environment variables needed (`vercel.json` is already set up). Test logic: `npm run test:local --prefix client`.

### Adding the real server later
1. Replace `vercel.json` with `vercel.server.json` (rename it) and move `server/vercel-entry.js` to `api/index.js` (for Vercel), or run on your BDIX server as described below.
2. Set `VITE_MODE=server` at build time so the UI calls `/api` instead of the browser storage.
3. Add the MongoDB variables listed under "Deploy on Vercel" below. Existing demo data can be re-entered or imported by a small script (ask for it).

---
# Softnext BD Business System: MERN (Phase 1)
MongoDB + Express + React (Vite) + Node. Phase 1: login, 3 roles, CEO dashboard, finance (income, expenses, accounts, transfers, receipts, monthly P&L, activity log).
Roles are enforced in the API (`server/index.js`, `server/auth.js`), not just hidden in the UI. Money is stored as integer paisa.

## Run (needs Node 20.12+ and a MongoDB you can reach)
    npm run install:all
    cp server/.env.example server/.env      # edit MONGODB_URI and JWT_SECRET
    npm run dev:server    # API on :5000   (first start prints the 3 passwords once)
    npm run dev:client    # app on :5173
Production: `npm run build && npm start` (Express serves the built client on PORT).
Verify everything on your server: `TEST_MONGODB_URI=mongodb://127.0.0.1:27017/softnext_test npm test` (wipes only that *_test database).
Reset a password: `npm run resetpw --prefix server -- email newpassword`

## BDIX / VPS setup (Ubuntu)
1. Install Node 22 and MongoDB Community (bind to 127.0.0.1 only, enable auth if exposed).
2. Copy the project, `npm run install:all && npm run build`, create `server/.env`.
3. Keep it running: `npm i -g pm2 && pm2 start "npm start" --name softnext && pm2 save && pm2 startup`
4. Put Nginx in front (proxy_pass http://127.0.0.1:5000) and add HTTPS with certbot. Set `NODE_ENV=production` (npm start does).
5. Back up daily: `mongodump --db softnext --out /backup/$(date +%F)` and copy `server/data/uploads` (receipts).

## Deploy on Vercel
Vercel cannot reach a private/BDIX MongoDB, so use MongoDB Atlas (free M0) or any MongoDB with a public address and a strong password.
1. Push this repo to GitHub, then Vercel -> Add New Project -> import it (leave Framework "Other"; `vercel.json` sets build and routing).
2. Add Environment Variables: `MONGODB_URI`, `JWT_SECRET` (long random string), `CEO_PASSWORD`, `EDITOR_PASSWORD`, `SALES_PASSWORD` (optional: `CEO_EMAIL`, `EDITOR_EMAIL`, `SALES_EMAIL`).
3. Deploy. The first request creates the three accounts, the 4 money accounts and the default categories.
Notes: receipts are stored in MongoDB (max 4 MB because of Vercel's request limit); the login rate limit is per serverless instance, so use long passwords.

## Editing the website from the portal (banners and products)
Sign in at `/login` as CEO, open **Website**. Changes are stored in Vercel Blob and shown on the public site within about a minute.
One-time setup: Vercel project, Storage, Create, Blob (choose Public), connect to this project (all environments), then redeploy. Without it the site shows the built-in content and saving shows a clear message.
Tests: `npm run test:auth`, `npm run test:content`, `npm run test:local --prefix client`.
