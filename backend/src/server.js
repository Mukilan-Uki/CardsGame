import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import sessionRoutes from './routes/sessions.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'CardMind API' }));
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);

const port = process.env.PORT || 5000;
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env');
await mongoose.connect(process.env.MONGO_URI);
app.listen(port, () => console.log(`CardMind API running on ${port}`));
