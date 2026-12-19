import cors from 'cors';
import express from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import requireDbConnection from './middleware/requireDb.js';
import healthRoutes from './routes/healthRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import authRoutes from './routes/authRoutes.js';
import portalRoutes from './routes/portalRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDist = path.resolve(__dirname, '..', 'client', 'dist');
const clientIndex = path.join(clientDist, 'index.html');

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

if (existsSync(clientIndex)) {
  app.use(express.static(clientDist));
  app.use((req, res, next) => {
    if (
      req.method === 'GET' &&
      !req.path.startsWith('/api/') &&
      req.accepts('html')
    ) {
      return res.sendFile(clientIndex);
    }
    return next();
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
