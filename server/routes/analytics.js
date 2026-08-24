import express from 'express';
import pool from '../db.js';
import authenticate from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  const [subjectTotals] = await pool.query(
    `SELECT s.id AS subject_id, s.name AS subject_name, COALESCE(SUM(ss.duration_minutes), 0) AS total_minutes
     FROM subjects s
     LEFT JOIN tasks t ON t.subject_id = s.id
     LEFT JOIN study_sessions ss ON ss.task_id = t.id AND ss.user_id = s.user_id
     WHERE s.user_id = ?
     GROUP BY s.id, s.name`,
    [req.userId]
  );

  const [[totals]] = await pool.query(
    'SELECT COALESCE(SUM(duration_minutes), 0) AS total_minutes, COUNT(*) AS session_count FROM study_sessions WHERE user_id = ?',
    [req.userId]
  );

  const [[taskCounts]] = await pool.query(
    `SELECT
       SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_count,
       SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_count,
       SUM(CASE WHEN status = 'pending' AND deadline < NOW() THEN 1 ELSE 0 END) AS overdue_count
     FROM tasks WHERE user_id = ?`,
    [req.userId]
  );

  res.json({
    subjectTotals,
    totalMinutes: totals.total_minutes,
    sessionCount: totals.session_count,
    pendingCount: taskCounts.pending_count || 0,
    completedCount: taskCounts.completed_count || 0,
    overdueCount: taskCounts.overdue_count || 0
  });
});

export default router;
