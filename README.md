# Vue Linktree

A simple link-in-bio app. TypeScript everywhere.

- **Frontend**: Vue 3 + Vite + TypeScript + Pinia + Vue Router
- **Backend**: Node.js + Express + TypeScript + Mongoose
- **Database**: MongoDB

> ⚠️ This folder is **not** runnable inside Lovable's preview (Lovable only supports React + Vite). Clone the repo to your machine and run it locally.

## What it does

- Email + password signup / login (JWT)
- Add/edit/delete your social links (Reddit, Discord, X, Roblox, GitHub, custom, etc.)
- Save a personal GitHub token → public page shows your followers, public repo count, and recent commits
- Public profile at `/u/:username` shows links + GitHub stats (no login required)

## Project layout

```
vue-linktree/
├── server/   # Express + TS API on :4000
└── client/   # Vue 3 + Vite app on :5173
```

## 1. Prerequisites

- Node.js 18+
- MongoDB running locally — quickest is Docker:
  ```bash
  docker run -d -p 27017:27017 --name mongo mongo:7
  ```

## 2. Backend

```bash
cd vue-linktree/server
cp .env.example .env
# Generate a JWT secret and paste it into .env:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
npm install
npm run dev
```

API runs on `http://localhost:4000`. Health check: `curl http://localhost:4000/api/health`.

## 3. Frontend

```bash
cd vue-linktree/client
npm install
npm run dev
```

Open `http://localhost:5173`.

## 4. Use it

1. Sign up at `/signup` (email, username, password 8+ chars).
2. Land on `/dashboard` → add links (label + url + platform).
3. Open **Settings** → paste a GitHub personal access token (classic, `read:user` scope is enough).
4. View your public page at `/u/<your-username>`.

## Env vars

`server/.env`:

```
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/linktree
JWT_SECRET=<paste hex>
CORS_ORIGIN=http://localhost:5173
```

`client/.env` (optional, defaults to `http://localhost:4000`):

```
VITE_API_URL=http://localhost:4000
```
