import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/authRoutes.js';
import videoRoutes from './routes/videoRoutes.js';
import bookmarkRoutes from './routes/bookmarkRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Standard middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));
app.use(express.json());

// Serving uploaded files static directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API routes mapping
app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/bookmarks', bookmarkRoutes);

// Test API status
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

export default app;
