import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/db.js';

// Route imports
import careerRoutes from './routes/careerRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import userRoutes from './routes/userRoutes.js';
import authRoutes from './routes/authRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import skillGapRoutes from './routes/skillGapRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import opportunityRoutes from './routes/opportunityRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import mlRoutes from './routes/mlRoutes.js';
import { ensureAdminUser, ensureDemoStudent } from './utils/adminBootstrap.js';

// Middleware imports
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import {
  authLimiter,
  aiLimiter,
  resumeLimiter,
  apiLimiter,
} from './middleware/rateLimitMiddleware.js';

// Load environment configuration from .env file
dotenv.config();

const app = express();

// Trust Vercel / reverse proxy headers so rate limiters identify client IPs accurately
app.set('trust proxy', 1);

// Track one-time cold-start DB connection and seed bootstrap across serverless invocations
let bootstrapPromise = null;
const ensureDatabaseReady = async () => {
  await connectDB();
  if (!bootstrapPromise) {
    bootstrapPromise = Promise.all([
      ensureAdminUser(),
      ensureDemoStudent(),
    ]).catch((err) => {
      bootstrapPromise = null;
      console.error('⚠️ Bootstrap warning:', err.message);
    });
  }
  await bootstrapPromise;
};

if (!process.env.VERCEL) {
  ensureDatabaseReady().catch((err) => {
    console.error('Initial DB connection failed:', err.message);
  });
}

// HTTP Security Headers via Helmet
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// Dynamic CORS configuration supporting development, Vercel previews, & production clients
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  process.env.CLIENT_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
].filter(Boolean);

const isDev = (process.env.NODE_ENV || 'development') === 'development';

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin, dev localhost/127.0.0.1, *.vercel.app, or allowedOrigins
      if (
        !origin ||
        isDev ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

// Built-in middleware to parse incoming request payloads as JSON (max 1MB payload protection)
app.use(express.json({ limit: '1mb' }));

// Base Health Check Endpoint (not rate-limited for container/k8s probes)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SkillBridge API is running and production-ready',
    environment: process.env.NODE_ENV || 'development',
    vercel: Boolean(process.env.VERCEL),
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB connection is ready before any API route runs (serverless cold-start safe)
app.use('/api', async (req, res, next) => {
  try {
    await ensureDatabaseReady();
    next();
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Database connection unavailable. Please verify MONGO_URI configuration.',
    });
  }
});

// Apply General Rate Limiter across all API routes
app.use('/api', apiLimiter);

// Mount Domain API Endpoints with targeted rate-limit guards
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/careers', careerRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/users', userRoutes);
app.use('/api/assessment', assessmentRoutes);
app.use('/api/skill-gap', skillGapRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/resumes', resumeLimiter, resumeRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ml', mlRoutes);

// 404 Route Handler Middleware
app.use(notFound);

// Global Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 SkillBridge Express Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log(`📡 Health check available at: http://localhost:${PORT}/api/health`);
  });
}

export default app;
