import cors from 'cors';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import requireDbConnection from './middleware/requireDb.js';
import healthRoutes from './routes/healthRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import authRoutes from './routes/authRoutes.js';
import portalRoutes from './routes/portalRoutes.js';

const parseAllowedOrigins = () => {
  const configured = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  return configured
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const app = express();

const allowedOrigins = parseAllowedOrigins();

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no Origin header (e.g., curl, server-to-server) or listed frontend origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error(`Origin ${origin} is not allowed by CORS policy.`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '100kb' }));

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    name: 'CareerTrack API',
    version: '1.0.0',
    health: '/api/health',
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', requireDbConnection, authRoutes);
app.use('/api/portal', requireDbConnection, portalRoutes);
app.use('/api/applications', requireDbConnection, jobRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
