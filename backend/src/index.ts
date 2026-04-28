import express, { Request, Response } from 'express';
import cors from 'cors';
import { applySecurity, requireAuth } from './middleware/security';
import cookieParser from 'cookie-parser';
import diagnosticoRouter from './routes/diagnostico';
import historialRouter from './routes/historial';
import authRouter from './routes/auth';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 5000;

// Security middlewares
applySecurity(app);
// Basic CORS with configurable origins (comma-separated in CORS_ORIGIN)
const rawOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',')
app.use(cors({
  origin: (origin: any, callback: any) => {
    if (!origin) return callback(null, true)
    if (rawOrigins.includes(origin)) return callback(null, true)
    callback(new Error('Not allowed by CORS'))
  }
  , credentials: true
}))
app.use(cookieParser())
app.use(express.json());

// Health endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Diagnostico routes (protected by JWT)
app.use('/diagnostico', diagnosticoRouter);
app.use('/auth', authRouter);
app.use('/historial', requireAuth, historialRouter);

app.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});
