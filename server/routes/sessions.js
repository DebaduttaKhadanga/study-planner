import express from 'express';
import pool from '../db.js';
import authenticate from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.post('/', async (req, res) => {
  const { task_id, duration_minutes } = req.body;
  if (!duration_minutes) {
    return res.status(400).json({ error: 'duration_minutes is required' });
  }
  const [result] = await pool.query(
    'INSERT INTO study_sessions (user_id, task_id, duration_minutes) VALUES (?, ?, ?)',
    [req.userId, task_id || null, duration_minutes]
  );
  res.status(201).json({
    id: result.insertId,
    user_id: req.userId,
    task_id: task_id || null,
    duration_minutes
  });
});

export default router;
