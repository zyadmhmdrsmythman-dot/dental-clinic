import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import scheduleRoutes from './routes/scheduleRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { sanitizeInput } from './middleware/authMiddleware.js';

dotenv.config();

// Attempt initial DB connection on local startup (serverless awaits per request)
if (!process.env.VERCEL) {
  connectDB().catch(() => {});
}

const app = express();

// Trust first reverse proxy so rate limiters use real client IP
app.set('trust proxy', 1);

// Disable X-Powered-By to prevent framework fingerprinting
app.disable('x-powered-by');

// 1. HTTP Security Headers with Helmet
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'http://localhost:*', 'https:'],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// 2. Strict CORS policy (supports localhost, CLIENT_URL list, and this project's Vercel domains)
const envClientOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((item) => item.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = [
  ...envClientOrigins,
  'https://dental-clinic-roan-mu.vercel.app',
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : null,
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
].filter(Boolean);

const vercelProjectOriginRegex = /^https:\/\/dental-clinic[a-z0-9-]*\.vercel\.app$/i;

const isAllowedOrigin = (origin) => {
  if (!origin) return true; // Mobile apps, curl, server-to-server
  const normalized = origin.replace(/\/$/, '');
  return allowedOrigins.includes(normalized) || vercelProjectOriginRegex.test(normalized);
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS: غير مسموح بالوصول من هذا النطاق'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400, // 24 hours
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// 3. Payload size limit (Prevents Denial of Service via large payloads)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 4. Input Sanitization (Prevents NoSQL injection & dangerous control characters)
app.use(sanitizeInput);

// 5. Global Rate Limiter: 200 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'تم تجاوز الحد المسموح به من الطلبات، يرجى المحاولة بعد قليل.',
  },
});
app.use('/api', globalLimiter);

// 7. Rate Limiter for appointment creation (Anti-spam: 10 bookings per 15 mins per IP)
const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'لقد قمت بحجز عدة مواعيد مؤخراً. يرجى الانتظار قليلاً قبل حجز موعد جديد.',
  },
});
app.use('/api/appointments', (req, res, next) => {
  if (req.method === 'POST') {
    return bookingLimiter(req, res, next);
  }
  next();
});

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    secured: true,
    service: 'Ayadati Dental Clinic API',
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB is connected before database-backed API routes (important for serverless cold starts)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Mount Routes
app.use('/api/appointments', appointmentRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);

// Serve built React frontend if available (single full-stack deployment)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../client/dist');

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  // Friendly root response when deployed as a standalone API server (e.g., Vercel Root Directory = server)
  app.get('/', (req, res) => {
    res.status(200).json({
      success: true,
      service: 'Ayadati Dental Clinic API',
      status: 'running',
      health: '/api/health',
    });
  });
}

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🛡️ My clinic’s protected server operates under the highest security standards on port: ${PORT}`);
  });
}

export default app;
