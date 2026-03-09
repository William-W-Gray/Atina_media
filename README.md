# 🎵 MediaVault — Full-Stack Media Platform

> A production-ready platform to upload, manage, and stream **music**, **videos**, and **blog posts** — with a glassmorphism UI, JWT authentication, and full admin panel.

---

## 📋 Table of Contents

1. [Tech Stack](#-tech-stack)
2. [Prerequisites](#-prerequisites)
3. [Project Structure](#-project-structure)
4. [Local Installation](#-local-installation)
5. [Environment Variables](#-environment-variables)
6. [External Service Setup](#-external-service-setup)
7. [Creating the First Admin User](#-creating-the-first-admin-user)
8. [Using the Admin Panel](#-using-the-admin-panel)
9. [API Reference](#-api-reference)
10. [Deployment Guide](#-deployment-guide)
11. [Troubleshooting](#-troubleshooting)
12. [Security Checklist](#-security-checklist)

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB Atlas |
| Auth & Storage | Supabase |
| Media CDN | Cloudinary |
| State | Zustand + React Query |
| Auth Tokens | JWT (access + refresh) |

---

## ✅ Prerequisites

Before you start, install the following:

- **Node.js** v18 or higher → [nodejs.org](https://nodejs.org)
- **npm** v9 or higher (bundled with Node.js)
- **Git** → [git-scm.com](https://git-scm.com)

You will also need **free accounts** on:

- [MongoDB Atlas](https://cloud.mongodb.com) — free M0 cluster
- [Supabase](https://supabase.com) — free tier (500MB DB, 1GB storage)
- [Cloudinary](https://cloudinary.com) — free tier (25GB storage, 25GB bandwidth)

Verify your local setup:

```bash
node --version   # must be v18+
npm --version    # must be v9+
git --version
```

---

## 📁 Project Structure

```
media-platform/
├── client/                      # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/          # PublicLayout, AdminLayout
│   │   ├── pages/
│   │   │   ├── admin/           # Dashboard, Music, Video, Blog, Users, Settings
│   │   │   └── public/          # HomePage, MusicPage, VideosPage, BlogPage
│   │   ├── services/
│   │   │   └── api.js           # Axios instance + interceptors
│   │   ├── store/
│   │   │   └── authStore.js     # Zustand auth state
│   │   └── App.jsx              # Router setup
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                      # Express backend
│   ├── config/
│   │   ├── database.js          # MongoDB connection
│   │   ├── supabase.js          # Supabase client
│   │   └── storage.js           # Cloudinary + Multer config
│   ├── middleware/
│   │   └── auth.js              # JWT verify middleware
│   ├── models/
│   │   ├── Admin.js             # Admin user schema
│   │   ├── Music.js             # Music track schema
│   │   ├── Video.js             # Video schema
│   │   └── Blog.js              # Blog post schema
│   ├── routes/
│   │   ├── auth.js              # Login, logout, refresh
│   │   ├── music.js             # Public + admin CRUD
│   │   ├── video.js             # Public + admin CRUD
│   │   ├── blog.js              # Public + admin CRUD
│   │   ├── admin.js             # Admin user management
│   │   ├── stats.js             # Dashboard stats
│   │   └── upload.js            # Image upload helper
│   ├── index.js                 # Server entry point
│   └── .env.example             # Environment variable template
│
└── package.json                 # Root workspace (runs both servers)
```

---

## 💻 Local Installation

### Step 1 — Clone or extract the project

```bash
# Clone from Git:
git clone https://github.com/your-username/media-platform.git
cd media-platform

# OR extract the ZIP:
unzip media-platform.zip
cd media-platform
```

### Step 2 — Install all dependencies

```bash
# Install root, client, and server dependencies in one command:
npm run install:all

# Or install each manually:
cd server && npm install
cd ../client && npm install
cd ..
```

### Step 3 — Set up environment variables

```bash
cd server
cp .env.example .env
```

Open `server/.env` in your editor and fill in every value (see [Environment Variables](#-environment-variables) below).

### Step 4 — Start the development servers

```bash
# From the project ROOT directory — starts BOTH servers:
npm run dev

# Backend runs at:  http://localhost:5000
# Frontend runs at: http://localhost:5173
```

> **Verify it works:** Open [http://localhost:5173](http://localhost:5173) for the public site and [http://localhost:5000/health](http://localhost:5000/health) to confirm the API is up.

---

## 🔐 Environment Variables

Create `server/.env` from the example file and fill in every value:

```env
# ── Server ──────────────────────────────────────────────
PORT=5000
NODE_ENV=development

# ── MongoDB ─────────────────────────────────────────────
MONGODB_URI=mongodb+srv://user:password@cluster0.abc123.mongodb.net/media_platform?retryWrites=true&w=majority

# ── Supabase ─────────────────────────────────────────────
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ── Cloudinary ────────────────────────────────────────────
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=your-api-secret

# ── JWT Auth ─────────────────────────────────────────────
JWT_SECRET=generate-a-long-random-64-char-hex-string-here
JWT_REFRESH_SECRET=generate-a-different-long-random-string-here

# ── First Admin Setup ─────────────────────────────────────
ADMIN_SETUP_KEY=pick-any-secret-key-you-will-use-once

# ── CORS ─────────────────────────────────────────────────
CLIENT_URL=http://localhost:5173

# ── File Size Limits (optional, defaults shown) ───────────
MAX_IMAGE_SIZE_MB=10
MAX_MUSIC_SIZE_MB=50
MAX_VIDEO_SIZE_MB=500
```

**Generate secure JWT secrets:**

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
# Run twice — use different values for JWT_SECRET and JWT_REFRESH_SECRET
```

---

## ☁️ External Service Setup

### MongoDB Atlas

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) → **Build a Database** → choose the **FREE M0** tier
2. Pick a cloud provider and region (closest to you = lowest latency)
3. Create a **database user** with a username and strong password
4. Under **Network Access** → Add IP Address → `0.0.0.0/0` (allow all — change this before production)
5. Click **Connect** → **Connect your application** → copy the connection string
6. Replace `<password>` in the string with your actual password
7. Paste the full URI into `MONGODB_URI` in your `.env`

```
# Example URI format:
mongodb+srv://myuser:MyP@ssw0rd@cluster0.abc123.mongodb.net/media_platform?retryWrites=true&w=majority
```

> **Tip:** If your password contains special characters (`@`, `#`, `!`, etc.), URL-encode them. For example, `p@ss` becomes `p%40ss`.

---

### Supabase

1. Go to [supabase.com](https://supabase.com) → **New Project** → give it a name and strong DB password
2. Wait ~2 minutes for provisioning
3. Go to **Settings → API**
4. Copy the **Project URL** → paste into `SUPABASE_URL`
5. Copy the **anon / public** key → paste into `SUPABASE_ANON_KEY`
6. Copy the **service_role** key → paste into `SUPABASE_SERVICE_ROLE_KEY`
7. Go to **Storage** → **New Bucket** → name it `media-files` → toggle **Public** on

---

### Cloudinary

1. Go to [cloudinary.com](https://cloudinary.com) → sign up for free
2. From the **Dashboard**, find your **Cloud Name**, **API Key**, and **API Secret**
3. Paste each into the matching `CLOUDINARY_*` variable in `.env`
4. No additional config needed — the app creates the `media-platform` folder automatically on first upload

---

## 👤 Creating the First Admin User

The first admin must be created via a one-time API call. The endpoint automatically locks itself once any admin exists.

### Step 1 — Make sure `ADMIN_SETUP_KEY` is set in your `.env`

```env
ADMIN_SETUP_KEY=my-secret-setup-key-2026
```

Restart the server after editing `.env`.

### Step 2 — Call the setup endpoint

**Using curl (macOS / Linux):**

```bash
curl -X POST http://localhost:5000/api/auth/setup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Super Admin",
    "email": "admin@mediavault.app",
    "password": "SecurePassword123!",
    "setupKey": "my-secret-setup-key-2026"
  }'
```

**Using PowerShell (Windows):**

```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/setup" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"name":"Super Admin","email":"admin@mediavault.app","password":"SecurePassword123!","setupKey":"my-secret-setup-key-2024"}'
```

**Using Postman / Insomnia:**

- Method: `POST`
- URL: `http://localhost:5000/api/auth/setup`
- Body (JSON):

```json
{
  "name": "Super Admin",
  "email": "admin@mediavault.app",
  "password": "SecurePassword123!",
  "setupKey": "my-secret-setup-key-2026"
}
```

### Step 3 — Successful response

```json
{
  "success": true,
  "message": "Admin account created successfully!",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "_id": "64a1f2c3...",
    "name": "Super Admin",
    "email": "admin@mediavault.app",
    "role": "super_admin"
  }
}
```

### Step 4 — Log in

Open [http://localhost:5173/admin/login](http://localhost:5173/admin/login) and sign in with the email and password you just created.

### Admin Roles

| Role | Permissions |
|------|------------|
| `super_admin` | Full access, including managing other admin users |
| `admin` | Manage all content (music, videos, blog) |
| `editor` | Create and edit content only — no delete or user management |

Additional admins can be created from **Admin → Admins** in the sidebar (super_admin only).

---

## 🎛 Using the Admin Panel

### Uploading Music

1. Navigate to **Music** in the sidebar → click **Upload Track**
2. Fill in: **Title**, **Artist**, **Album** (optional), **Genre** (e.g. `Pop, R&B`)
3. Upload an **audio file** (MP3, WAV, FLAC — max 50MB)
4. Optionally upload a **cover image** (JPG, PNG — max 10MB)
5. Toggle **Published** to make it visible publicly
6. Toggle **Featured** to highlight it on the homepage
7. Toggle **Allow Download** to enable download button for users

### Adding Videos

1. Navigate to **Videos** → click **Add Video**
2. Choose either:
   - **Upload a video file** (MP4, MOV — max 500MB), OR
   - **Embed YouTube** by pasting the video ID (e.g. `dQw4w9WgXcQ` from `youtube.com/watch?v=dQw4w9WgXcQ`)
3. Upload a custom **thumbnail** (optional)
4. Set category, tags, and publish status

### Writing Blog Posts

1. Navigate to **Blog** → click **New Post**
2. Enter a **title**, **category**, and **content** (HTML supported in the content field)
3. Upload a **cover image** (optional)
4. Add comma-separated **tags**
5. Toggle **Published** to go live immediately, or leave off to save as draft

### Content Actions

| Action | How |
|--------|-----|
| Publish / Unpublish | Click the eye icon on any table row |
| Edit | Click the pencil icon |
| Delete | Click the trash icon and confirm |
| Feature (music) | Click the star icon |

---

## 📡 API Reference

**Base URL:** `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Auth Required | Description |
|--------|----------|:---:|-------------|
| `POST` | `/auth/setup` | — | Create first admin (one-time) |
| `POST` | `/auth/login` | — | Login, returns access + refresh tokens |
| `POST` | `/auth/logout` | ✅ | Invalidate session |
| `POST` | `/auth/refresh` | — | Exchange refresh token for new access token |
| `GET` | `/auth/me` | ✅ | Get current admin profile |
| `PATCH` | `/auth/change-password` | ✅ | Update password |

### Music

| Method | Endpoint | Auth | Description |
|--------|----------|:---:|-------------|
| `GET` | `/music` | — | List published tracks (supports `?search=&genre=&page=&limit=`) |
| `GET` | `/music/:id` | — | Get track, increments play count |
| `POST` | `/music/:id/download` | — | Log download, returns download URL |
| `GET` | `/music/genres/list` | — | Get list of all genres |
| `GET` | `/music/admin/all` | ✅ | List all tracks including drafts |
| `POST` | `/music/admin` | ✅ | Upload track (`multipart/form-data`) |
| `PUT` | `/music/admin/:id` | ✅ | Update track metadata or files |
| `DELETE` | `/music/admin/:id` | ✅ | Delete track + Cloudinary files |

Videos (`/videos`) and Blog (`/blog`) follow the same pattern.

### Stats

| Method | Endpoint | Auth | Description |
|--------|----------|:---:|-------------|
| `GET` | `/stats/dashboard` | ✅ | Full dashboard stats |
| `GET` | `/stats/public` | — | Public counts only |

---

## 🚀 Deployment Guide

### Option A — Railway (Backend) + Vercel (Frontend) ⭐ Recommended

**This is the easiest zero-config option.**

#### Deploy the Backend on Railway

1. Push your project to GitHub
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
3. Select your repo, set **Root Directory** to `server`
4. In Railway dashboard → **Variables** tab, add every variable from your `.env`:

```
PORT=5000
NODE_ENV=production
MONGODB_URI=...
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
CLIENT_URL=https://your-app.vercel.app
```

5. Railway auto-deploys. Copy your public URL (e.g. `https://your-app.railway.app`)

#### Deploy the Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project** → import your GitHub repo
2. Set **Root Directory** to `client`
3. Build settings are auto-detected (Vite)
4. Add environment variable: `VITE_API_URL` = `https://your-app.railway.app`
5. In `client/src/services/api.js`, ensure the base URL uses the env var:

```js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});
```

6. Click **Deploy**

> **CORS:** In `server/index.js`, update the CORS origin:
> ```js
> origin: [process.env.CLIENT_URL, 'https://your-app.vercel.app']
> ```

---

### Option B — Render (Both Frontend & Backend)

#### Backend on Render

1. Go to [render.com](https://render.com) → **New → Web Service**
2. Connect your GitHub repo
3. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add all environment variables in the Render dashboard
5. Copy the generated URL

#### Frontend on Render (Static Site)

1. **New → Static Site** → connect same repo
2. Settings:
   - **Root Directory:** `client`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
3. Add: `VITE_API_URL` = your backend Render URL

---

### Option C — Self-Hosted VPS (Ubuntu)

#### 1. Server Setup

```bash
# Update the system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (keeps the app running)
sudo npm install -g pm2

# Install Nginx (reverse proxy)
sudo apt install -y nginx
```

#### 2. Deploy the Application

```bash
# Clone the repo
git clone https://github.com/your-username/media-platform.git /var/www/mediavault
cd /var/www/mediavault

# Install dependencies
npm run install:all

# Build the frontend
cd client && npm run build && cd ..

# Configure the server environment
cd server
cp .env.example .env
nano .env         # Fill in all production values
NODE_ENV=production in the .env

# Start the backend with PM2
pm2 start index.js --name "mediavault-api"
pm2 save
pm2 startup       # Follow the printed command to enable auto-start
```

#### 3. Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/mediavault
```

Paste the following configuration (replace `your-domain.com`):

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # Serve the React frontend
    root /var/www/mediavault/client/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests to Node.js
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Increase upload size limits
    client_max_body_size 550M;
}
```

```bash
# Enable the config and reload Nginx
sudo ln -s /etc/nginx/sites-available/mediavault /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 4. Add SSL (Free with Certbot)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
# Certbot configures HTTPS automatically — renews every 90 days
```

#### 5. Update the App (future deployments)

```bash
cd /var/www/mediavault
git pull origin main
npm run install:all
cd client && npm run build && cd ..
pm2 restart mediavault-api
```

---

### MongoDB Atlas — Production Network Access

For any cloud deployment, update your Atlas network access:

1. **Atlas → Network Access → Remove** the `0.0.0.0/0` dev rule
2. Add your server's **specific IP address** (e.g. `1.2.3.4/32`)
3. For Railway/Render/Vercel: check their docs for outbound IP ranges and add all of them, or use Atlas **VPC Peering** for private connectivity

---

### Environment Variables Checklist for Production

Before going live, verify these are set correctly on your hosting platform:

- [ ] `NODE_ENV=production`
- [ ] `MONGODB_URI` points to your Atlas production cluster
- [ ] `JWT_SECRET` is a unique 64+ character random string
- [ ] `JWT_REFRESH_SECRET` is a different unique 64+ character string
- [ ] `CLIENT_URL` matches your exact production frontend URL (no trailing slash)
- [ ] `CLOUDINARY_*` credentials are correct
- [ ] `SUPABASE_*` credentials are correct
- [ ] `ADMIN_SETUP_KEY` is removed or rotated after creating the first admin

---

## 🔧 Troubleshooting

### MongoDB Connection Error

```
MongooseServerSelectionError: Could not connect to any servers
```

- Check your `MONGODB_URI` — ensure the password is URL-encoded (e.g. `@` → `%40`)
- In Atlas → **Network Access**: confirm your IP (or `0.0.0.0/0` for dev) is whitelisted
- Ensure the database user has **Read and Write** privileges

### File Upload Fails

```
Error: File too large
```

- Increase `MAX_MUSIC_SIZE_MB` / `MAX_VIDEO_SIZE_MB` in `.env`
- For Nginx, ensure `client_max_body_size` is set high enough (e.g. `550M`)

```
Error: Cloudinary upload failed
```

- Double-check `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`
- Free tier limit: 25GB storage and 25GB bandwidth per month

### CORS Errors

```
Access to XMLHttpRequest blocked by CORS policy
```

- Ensure `CLIENT_URL` in `server/.env` exactly matches the frontend origin (including `http://` and port)
- In production, ensure both `CLIENT_URL` and the Vercel domain are listed in the CORS config

### Cannot Log Into Admin Panel

- Confirm you created the admin via `/api/auth/setup` successfully
- Check browser DevTools (Network tab) for the exact error response
- If you get `401 Unauthorized`, your JWT secrets may have changed — log out, clear `localStorage`, and log in again

### Port Already in Use

```bash
# macOS / Linux — find what is using port 5000:
lsof -i :5000

# Windows:
netstat -ano | findstr :5000

# Kill the process or change PORT in .env
```

### Frontend Build Fails

```bash
# Clear cache and reinstall:
cd client
rm -rf node_modules .vite dist
npm install
npm run build
```

---

## 🔒 Security Checklist

Before going to production:

- [ ] Rotate all secrets — regenerate `JWT_SECRET` and `JWT_REFRESH_SECRET` with fresh random values
- [ ] Remove or invalidate `ADMIN_SETUP_KEY` after the first admin is created
- [ ] Restrict MongoDB Atlas network access to your server's IP only
- [ ] Enable HTTPS — use Certbot on VPS, or Vercel/Railway which provide it automatically
- [ ] Use strong admin passwords (12+ characters, mixed case, numbers, symbols)
- [ ] Ensure `.env` is in `.gitignore` and never committed to version control
- [ ] Review file upload size limits in `.env` to prevent abuse

**Already built into the app:**

- 🔑 bcrypt password hashing (12 rounds)
- 🔄 JWT refresh token rotation
- 🛡 Helmet.js security headers
- ⏱ Express rate limiting (200 req/15min general, 10 req/15min for auth)
- ✅ Input validation with `express-validator`
- 🌐 CORS protection

---

## 📞 Quick Reference

### Local Development URLs

| URL | Purpose |
|-----|---------|
| `http://localhost:5173` | Public website |
| `http://localhost:5173/admin/login` | Admin login |
| `http://localhost:5173/admin/dashboard` | Admin dashboard |
| `http://localhost:5000` | API server |
| `http://localhost:5000/health` | API health check |

### NPM Scripts (run from project root)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both frontend and backend |
| `npm run dev:server` | Start backend only |
| `npm run dev:client` | Start frontend only |
| `npm run build` | Build frontend for production |
| `npm run install:all` | Install all dependencies |

### Default File Size Limits

| Type | Default | Env Variable |
|------|---------|-------------|
| Images | 10 MB | `MAX_IMAGE_SIZE_MB` |
| Audio | 50 MB | `MAX_MUSIC_SIZE_MB` |
| Video | 500 MB | `MAX_VIDEO_SIZE_MB` |

---

> Built with React · Node.js · MongoDB · Supabase · Cloudinary
