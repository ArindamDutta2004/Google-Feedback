# FeedbackHub Deployment Guide

This project has four deployable parts:

- Public backend: `backend`
- Public frontend: `frontend`
- Admin backend: `admin/backend`
- Admin frontend: `admin/frontend`

Both backend services use the same PostgreSQL database and the same Cloudinary account. The admin backend reads environment variables from `backend/.env` in local development, so keep the shared backend configuration there.

## 1. Required Services

- Node.js 18 or newer
- PostgreSQL database, for example Neon
- Cloudinary account for image and PDF uploads
- A hosting provider for Node services and static frontends, for example Render, Railway, Fly.io, Vercel, Netlify, or Cloudflare Pages

## 2. Environment Variables

Set these on the public backend service:

```env
NODE_ENV=production
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
PORT=5000
FRONTEND_URL=https://your-public-frontend.example.com
ADMIN_FRONTEND_URL=https://your-admin-frontend.example.com
ADMIN_ACCESS_KEY=choose-a-long-private-admin-key
API_RATE_LIMIT_MAX=300
ADMIN_RATE_LIMIT_MAX=1000
```

Set these on the public frontend service:

```env
VITE_API_URL=https://your-public-backend.example.com/api
```

Set these on the admin backend service:

```env
NODE_ENV=production
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
ADMIN_PORT=5001
ADMIN_FRONTEND_URL=https://your-admin-frontend.example.com
ADMIN_ACCESS_KEY=choose-a-long-private-admin-key
ADMIN_RATE_LIMIT_MAX=1000
```

Set these on the admin frontend service:

```env
VITE_ADMIN_API_URL=https://your-admin-backend.example.com/api
VITE_FEEDBACK_URL=https://your-public-frontend.example.com
```

## 3. Database Setup

Run this once from the `backend` folder after `DATABASE_URL` is configured:

```bash
npm install
npm run db:generate
npm run db:push
```

For production, prefer a managed PostgreSQL database with automatic backups enabled.

## 4. Build Commands

Public backend:

```bash
cd backend
npm install
npm run db:generate
npm start
```

Public frontend:

```bash
cd frontend
npm install
npm run build
```

Publish the generated `frontend/dist` folder as a static site.

Admin backend:

```bash
cd admin/backend
npm install
npm start
```

Admin frontend:

```bash
cd admin/frontend
npm install
npm run build
```

Publish the generated `admin/frontend/dist` folder as a static site.

## 5. Live Sync Behavior

The public feed refreshes automatically every 10 seconds while the tab is active.

The admin dashboard refreshes feedback every 3 seconds and session/stat data every 15 seconds while the tab is active. This keeps newly submitted feedback, admin edits, deletes, and helpful counts visible without a manual browser refresh.

## 6. Production Checklist

- Use HTTPS for all four URLs.
- Set `ADMIN_ACCESS_KEY` to a long random value and keep it private.
- Put the public frontend URL in `FRONTEND_URL`.
- Put the admin frontend URL in `ADMIN_FRONTEND_URL`.
- Put the deployed API URLs in `VITE_API_URL` and `VITE_ADMIN_API_URL` before building the frontends.
- Run `npm run build` in both frontend folders before release.
- Run `npm run db:generate` and `npm run db:push` from `backend` during initial deployment.
- Confirm `/api/health` works on both backend services.
- Confirm Cloudinary uploads work for images and PDFs.
