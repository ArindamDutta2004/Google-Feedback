# FeedbackHub Deployment Guide (Render + Vercel)

This project has four deployable parts:

- Public backend: `backend`
- Public frontend: `frontend`
- Admin backend: `admin/backend`
- Admin frontend: `admin/frontend`

Both backend services use the same PostgreSQL database and the same Cloudinary account.

## 1. Accounts and services

- Render (for the two Node backends)
- Vercel (for the two Vite frontends)
- PostgreSQL (Neon or Render Postgres)
- Cloudinary

## 2. Environment variables

Public backend (Render service):

```env
NODE_ENV=production
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
PORT=5000
FRONTEND_URL=https://your-public-frontend.vercel.app
ADMIN_FRONTEND_URL=https://your-admin-frontend.vercel.app
ADMIN_ACCESS_KEY=choose-a-long-private-admin-key
API_RATE_LIMIT_MAX=300
ADMIN_RATE_LIMIT_MAX=1000
```

Admin backend (Render service):

```env
NODE_ENV=production
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
ADMIN_PORT=5001
ADMIN_FRONTEND_URL=https://your-admin-frontend.vercel.app
ADMIN_ACCESS_KEY=choose-a-long-private-admin-key
ADMIN_RATE_LIMIT_MAX=1000
```

Public frontend (Vercel project):

```env
VITE_API_URL=https://your-public-backend.onrender.com/api
```

Admin frontend (Vercel project):

```env
VITE_ADMIN_API_URL=https://your-admin-backend.onrender.com/api
VITE_FEEDBACK_URL=https://your-public-frontend.vercel.app
```

## 3. Database setup (one time)

From the `backend` folder locally after `DATABASE_URL` is ready:

```bash
npm install
npm run db:generate
npm run db:push
```

If you want sample data:

```bash
npm run db:seed
```

## 4. Deploy the public backend to Render

1. Push the repo to GitHub.
2. In Render, create a new Web Service.
3. Connect your GitHub repo.
4. Set Root Directory to `backend`.
5. Build Command: `npm install && npm run db:generate`.
6. Start Command: `npm start`.
7. Set the environment variables from Section 2 (public backend).
8. Deploy and note the Render URL (you will use it in Vercel).

## 5. Deploy the admin backend to Render

1. Create another Web Service in Render.
2. Connect the same repo.
3. Set Root Directory to `admin/backend`.
4. Build Command: `npm install`.
5. Start Command: `npm start`.
6. Set the environment variables from Section 2 (admin backend).
7. Deploy and note the Render URL.

## 6. Deploy the public frontend to Vercel

1. In Vercel, create a new Project from the GitHub repo.
2. Set Root Directory to `frontend`.
3. Framework preset: Vite.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Set `VITE_API_URL` to your public backend Render URL + `/api`.
7. Deploy.

## 7. Deploy the admin frontend to Vercel

1. Create another Vercel Project from the same repo.
2. Set Root Directory to `admin/frontend`.
3. Framework preset: Vite.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Set `VITE_ADMIN_API_URL` to your admin backend Render URL + `/api`.
7. Set `VITE_FEEDBACK_URL` to your public frontend Vercel URL.
8. Deploy.

## 8. Post-deploy checks

- Open `https://your-public-backend.onrender.com/api/health`.
- Open `https://your-admin-backend.onrender.com/api/health`.
- Submit feedback from the public site and verify it appears in the admin site.
- Upload an image or PDF and confirm Cloudinary receives it.

## 9. Production checklist

- Use HTTPS for all four URLs.
- Keep `ADMIN_ACCESS_KEY` private and long.
- Verify `FRONTEND_URL` and `ADMIN_FRONTEND_URL` match the deployed frontends.
- Confirm both frontends are built with the correct API URLs.
