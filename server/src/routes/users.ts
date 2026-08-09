import { Router, Response } from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// GET /api/users — discover all users except self
router.get('/', (req: AuthRequest, res: Response) => {
  const users = db.prepare(`
    SELECT
      u.id,
      u.name,
      u.bio,
      u.headline,
      u.created_at,
      (SELECT COUNT(*) FROM follows WHERE following_id = u.id) AS followers_count,
      (SELECT COUNT(*) FROM follows WHERE follower_id  = u.id) AS following_count,
      EXISTS(
        SELECT 1 FROM follows
        WHERE follower_id = ? AND following_id = u.id
      ) AS is_following
    FROM users u
    WHERE u.id != ?
    ORDER BY u.created_at DESC
  `).all(req.userId, req.userId);

  res.json({ users });
});

// GET /api/users/:id — get any user's public profile
router.get('/:id', (req: AuthRequest, res: Response) => {
  const targetId = parseInt(req.params.id, 10);

  if (Number.isNaN(targetId)) {
    res.status(400).json({ error: 'Invalid user id' });
    return;
  }

  const user = db.prepare(`
    SELECT
      u.id,
      u.name,
      u.bio,
      u.headline,
      u.created_at,
      (SELECT COUNT(*) FROM follows WHERE following_id = u.id) AS followers_count,
      (SELECT COUNT(*) FROM follows WHERE follower_id  = u.id) AS following_count,
      EXISTS(
        SELECT 1 FROM follows
        WHERE follower_id = ? AND following_id = u.id
      ) AS is_following
    FROM users u
    WHERE u.id = ?
  `).get(req.userId, targetId);

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json({ user });
});

// GET /api/users/:id/followers
router.get('/:id/followers', (req: AuthRequest, res: Response) => {
  const targetId = parseInt(req.params.id, 10);

  const users = db.prepare(`
    SELECT
      u.id,
      u.name,
      u.headline,
      EXISTS(
        SELECT 1 FROM follows
        WHERE follower_id = ? AND following_id = u.id
      ) AS is_following
    FROM follows f
    JOIN users u ON u.id = f.follower_id
    WHERE f.following_id = ?
    ORDER BY f.created_at DESC
  `).all(req.userId, targetId);

  res.json({ users });
});

// GET /api/users/:id/following
router.get('/:id/following', (req: AuthRequest, res: Response) => {
  const targetId = parseInt(req.params.id, 10);

  const users = db.prepare(`
    SELECT
      u.id,
      u.name,
      u.headline,
      EXISTS(
        SELECT 1 FROM follows
        WHERE follower_id = ? AND following_id = u.id
      ) AS is_following
    FROM follows f
    JOIN users u ON u.id = f.following_id
    WHERE f.follower_id = ?
    ORDER BY f.created_at DESC
  `).all(req.userId, targetId);

  res.json({ users });
});

export default router;
