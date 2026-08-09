import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// POST /api/relationships/follow/:id
router.post('/follow/:id', (req: AuthRequest, res: Response) => {
  const followingId = parseInt(req.params.id, 10);

  if (Number.isNaN(followingId)) {
    res.status(400).json({ error: 'Invalid user id' });
    return;
  }

  if (followingId === req.userId) {
    res.status(400).json({ error: 'You cannot follow yourself' });
    return;
  }

  db.prepare(
    `INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)`,
  ).run(req.userId, followingId);

  res.status(201).json({ message: 'Followed' });
});

// DELETE /api/relationships/follow/:id
router.delete('/follow/:id', (req: AuthRequest, res: Response) => {
  const followingId = parseInt(req.params.id, 10);

  if (Number.isNaN(followingId)) {
    res.status(400).json({ error: 'Invalid user id' });
    return;
  }

  db.prepare(
    `DELETE FROM follows WHERE follower_id = ? AND following_id = ?`,
  ).run(req.userId, followingId);

  res.json({ message: 'Unfollowed' });
});

export default router;
