const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../../backend/.env') });

const adminRoutes = require('./routes/admin.routes');
const uploadRoutes = require('../../../backend/src/routes/upload.routes');
const tagRoutes = require('../../../backend/src/routes/tag.routes');
const { errorHandler, notFound } = require('../../../backend/src/middleware/error.middleware');
const { requireAdmin } = require('./middleware/admin.middleware');

const app = express();
const PORT = process.env.ADMIN_PORT || 5001;

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

const allowedOrigins = (process.env.ADMIN_FRONTEND_URL || 'http://localhost:5174')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;

  if (process.env.NODE_ENV !== 'production') {
    return /^http:\/\/(localhost|127\.0\.0\.1):51\d{2}$/.test(origin);
  }

  return false;
};

app.use(cors({
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.ADMIN_RATE_LIMIT_MAX || '1000', 10),
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(process.env.NODE_ENV !== 'production' ? morgan('dev') : morgan('combined'));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'admin',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.use('/api', adminRoutes);
app.use('/api/upload', requireAdmin, uploadRoutes);
app.use('/api/tags', requireAdmin, tagRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Admin server running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
