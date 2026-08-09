import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// GET /api/account
router.get('/', (req: AuthRequest, res: Response) => {
  const account = db.prepare(`
    SELECT
      u.id,
      u.name,
      u.email,
      u.bio,
      u.headline,
      u.created_at,
      (SELECT COUNT(*) FROM follows WHERE following_id = u.id) AS followers_count,
      (SELECT COUNT(*) FROM follows WHERE follower_id  = u.id) AS following_count
    FROM users u
    WHERE u.id = ?
  `).get(req.userId);

  res.json({ account });
});

// PUT /api/account
router.put('/', (req: AuthRequest, res: Response) => {
  const { name, bio, headline } = req.body as {
    name?: string;
    bio?: string;
    headline?: string;
  };

  db.prepare(`
    UPDATE users
    SET
      name     = COALESCE(?, name),
      bio      = COALESCE(?, bio),
      headline = COALESCE(?, headline),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(name ?? null, bio ?? null, headline ?? null, req.userId);

  const account = db.prepare(
    'SELECT id, name, email, bio, headline, created_at FROM users WHERE id = ?',
  ).get(req.userId);

  res.json({ account });
});

export default router;
