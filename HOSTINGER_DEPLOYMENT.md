# NewsPercent New Year 2027 Greeting Platform — Hostinger Deployment Guide

This application lives completely inside `newspercent-greetings/` so it **never overwrites or modifies** your existing `newspercent.com` website files.

---

## 1. Pre-Deployment Check (Required on Hostinger)

Before deploying to `newspercent.com`:

1. Log in to **hPanel** → select your hosting plan for `newspercent.com`.
2. **Verify Node.js support**:
   - **Hostinger VPS / Business / Cloud (with Node.js Web Apps)**: Supports running this Express + React app directly (`Node.js 18+` or `20+`).
   - **Legacy Shared Web Hosting (PHP-only, no Node.js)**: Cannot run the Express backend directly inside `public_html`.
     - If your plan is PHP-only, keep the React frontend build safely on Hostinger (`newspercent.com/greetings` or subdomain) and point `/api/*` to a Node.js host/VPS — **do not purchase a new domain**, `newspercent.com` remains your primary domain.
3. **Inspect existing `public_html/`**:
   - Take a full backup in hPanel before updating routing.
   - Do **not** delete existing WordPress / PHP / HTML files belonging to the main NewsPercent site.

---

## 2. Environment Variables (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

| Variable | Description |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | Port assigned by Hostinger Node.js runner (default `5000`) |
| `PUBLIC_SITE_URL` | `https://newspercent.com` |
| `CLIENT_ORIGIN` | `https://newspercent.com` |
| `MONGODB_URI` | MongoDB Atlas SRV connection string |
| `JWT_SECRET` | Long random secret (48+ characters) |
| `COOKIE_SECURE` | `true` (since `newspercent.com` uses HTTPS) |
| `ANALYTICS_SALT` | Separate random string for privacy-safe SHA-256 visitor hashing |
| `CLOUDINARY_CLOUD_NAME` | From Cloudinary Dashboard |
| `CLOUDINARY_API_KEY` | From Cloudinary Dashboard |
| `CLOUDINARY_API_SECRET` | From Cloudinary Dashboard |
| `CLOUDINARY_FOLDER` | `newspercent-greetings-2027` |
| `ADMIN_NAME` | Display name for initial admin |
| `ADMIN_USERNAME` | Login username for initial admin |
| `ADMIN_PASSWORD` | Strong password (10+ characters) — used **only** during `npm run seed` |

> **Security**: Never commit `server/.env` or place MongoDB/Cloudinary/JWT credentials inside `client/`.

---

## 3. Build & Seed Commands

```bash
cd newspercent-greetings

# 1. Install backend and frontend dependencies
npm run install:all

# 2. Build the production React frontend (outputs to client/dist)
npm run build

# 3. Create the initial administrator account & default greeting config in MongoDB Atlas
npm run seed

# 4. Run the Express server (serves API + dynamic OG tags + client/dist)
npm start
```

Verify health after startup:
```
GET https://newspercent.com/api/health
```

---

## 4. Routing & Coexistence on `newspercent.com`

### Option A: Greeting Platform is the Main App on `newspercent.com` (Recommended when running Node.js on the root domain)
Express handles everything natively:
- `https://newspercent.com/` → Editorial NewsPercent 2027 landing page
- `https://newspercent.com/admin` → Protected Admin Dashboard
- `https://newspercent.com/greetings/<slug>` → Personalised greeting page with **server-injected Open Graph tags** (WhatsApp, LinkedIn, X previews show the recipient's name & photo)
- `https://newspercent.com/api/*` → Secure Express REST API

### Option B: Existing NewsPercent Website Already Runs at `newspercent.com/`
Keep your existing site untouched and proxy **only** `/greetings/`, `/admin`, and `/api/` (or host the Express app on port `5000` via PM2 / Hostinger Node.js Web App) using the rules in `server/deployment/htaccess-greetings-only.txt`.

> Note: Dynamic WhatsApp / Open Graph preview metadata for `/greetings/<slug>` works automatically whenever requests to `/greetings/<slug>` pass through the Express server (Option A or reverse proxy in Option B).

---

## 5. Swapping in the Official NewsPercent Logo

A clean placeholder logo is provided so you can replace it in seconds:
1. Replace `client/public/newspercent-logo.svg` (and optionally `client/public/og-default.svg`).
2. Update `client/src/components/BrandLogo.jsx` to render `<img src="/newspercent-logo.svg" alt="NewsPercent" />` if your official logo is a standalone image file.
3. Re-run `npm run build`.

---

## 6. MongoDB Atlas Checklist

- Create a dedicated database user with read/write access to `newspercent_greetings`.
- Allowlist your Hostinger server outbound IP in **Network Access**.
- Confirm SSL/TLS is enabled (default for `mongodb+srv://`).

## 7. Cloudinary Checklist

- Copy Cloud Name, API Key, and API Secret into `server/.env`.
- Uploads are automatically validated (JPG/JPEG/PNG/WebP, max 5 MB, magic-byte checked), cropped/optimized with `f_auto,q_auto`, and resized for mobile, desktop, and Open Graph previews.
- No image binaries are stored in MongoDB.
