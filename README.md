# FeedbackHub — Google-Inspired Business Feedback Platform

A modern, full-stack feedback platform with a premium Google Material Design-inspired UI. Built with React, Express, PostgreSQL, and Cloudinary.

## ✨ Features

- **Public Feedback System** — No authentication required
- **Star Ratings** — Animated 1-5 star rating system
- **File Uploads** — Drag-and-drop with Cloudinary storage
- **Auto Avatars** — DiceBear-generated unique avatars
- **Sentiment Analysis** — Auto-labeled Positive/Neutral/Negative
- **Helpful Reactions** — Anonymous helpful voting system
- **Tags** — Categorize feedback (Refund, Feature Request, etc.)
- **Smart Sorting** — Latest, Highest Rated, Most Helpful
- **Rating Filters** — Filter by star rating
- **Search** — Search through feedback
- **Infinite Scroll** — Smooth paginated loading
- **Dark/Light Mode** — Toggle with persistence
- **Confetti** — Celebratory animation on positive reviews
- **Image Gallery** — Lightbox viewer for attachments
- **Mobile-First** — Responsive with FAB and bottom-sheet UX

## 🛠️ Tech Stack

### Frontend
- React 19 + Vite
- Tailwind CSS v4
- Framer Motion
- TanStack React Query
- Zustand
- React Hook Form + Zod
- Axios

### Backend
- Node.js + Express
- Prisma ORM
- PostgreSQL (Neon DB)
- Cloudinary
- Helmet + Rate Limiting

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (recommend [Neon](https://neon.tech))
- [Cloudinary](https://cloudinary.com) account

### Backend Setup

```bash
cd backend

# Copy env template and fill in your values
cp .env.example .env

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) Seed sample data
npm run db:seed

# Start dev server
npm run dev
```

The public backend runs on `PORT` and defaults to `5000`.

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The public frontend runs on `5173` and contains no admin route, link, API client, or admin bundle.

### Admin Setup

The admin panel is separated under `admin/` and runs on different ports.

```bash
cd admin/backend
npm install
npm run dev
```

The admin backend defaults to `ADMIN_PORT=5001` and serves admin APIs at `/api/*`.

```bash
cd admin/frontend
npm install
npm run dev
```

The admin frontend runs on `5174` and talks to `VITE_ADMIN_API_URL` or `http://localhost:5001/api` by default.

### Environment Variables

**Backend (.env)**
```
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
PORT=5000
FRONTEND_URL=http://localhost:5173
ADMIN_PORT=5001
ADMIN_FRONTEND_URL=http://localhost:5174
ADMIN_ACCESS_KEY=choose_a_private_key
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/feedbacks` | Get paginated feedbacks |
| POST | `/api/feedbacks` | Create new feedback |
| GET | `/api/feedbacks/:id` | Get single feedback |
| POST | `/api/feedbacks/:id/helpful` | Toggle helpful reaction |
| POST | `/api/upload` | Upload files |
| DELETE | `/api/upload/:id` | Delete uploaded file |
| GET | `/api/tags` | Get all tags |
| GET | `/api/health` | Health check |

Admin endpoints are served only by `admin/backend`, not by the public backend.

### Query Parameters for GET /api/feedbacks
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 10, max: 50)
- `sort` — `latest` | `highest` | `helpful`
- `rating` — Filter by rating (1-5)
- `tag` — Filter by tag name
- `search` — Search in name and message

## 📁 Project Structure

```
├── frontend/
│   └── src/
│       ├── api/          # API layer
│       ├── components/
│       │   ├── ui/       # Reusable components
│       │   └── feedback/ # Feature components
│       ├── hooks/        # Custom hooks
│       ├── lib/          # Utilities
│       ├── store/        # Zustand store
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   └── src/
│       ├── config/       # DB & Cloudinary
│       ├── controllers/  # Business logic
│       ├── middleware/    # Error & validation
│       ├── routes/       # API routes
│       └── server.js
```

## License

MIT
