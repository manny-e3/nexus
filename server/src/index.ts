import path from 'path';
import dotenv from 'dotenv';
// __dirname = server/src — go up two levels to reach the repo root .env
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { runMigrations } from './db/migrations';
import authRoutes from './routes/auth';
import accountRoutes from './routes/accounts';
import userRoutes from './routes/users';
import relationshipRoutes from './routes/relationships';

const app = express();
const PORT = parseInt(process.env.PORT ?? '5000', 10);
const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:5173';

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/users', userRoutes);
app.use('/api/relationships', relationshipRoutes);

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// ── Startup ──────────────────────────────────────────────────────────────────
function main() {
  try {
    runMigrations();
    app.listen(PORT, () => {
      console.log(`🚀  Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌  Failed to start:', err);
    process.exit(1);
  }
}

main();
