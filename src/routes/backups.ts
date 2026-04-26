import { Router, Request, Response } from 'express';
import { listBackups } from '../services/backup.js';

const router = Router();

router.get('/backups', (_req: Request, res: Response): void => {
  try {
    res.json(listBackups());
  } catch (error) {
    console.error('List error:', error);
    res.status(500).json({ error: 'Failed to list backups' });
  }
});

export default router;
