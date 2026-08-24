import express from 'express';
import pool from '../db.js';
import authenticate from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  const { status, filter } = req.query;
  const conditions = ['user_id = ?'];
  const params = [req.userId];

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (filter === 'overdue') {
    conditions.push('deadline < NOW()');
    conditions.push("status != 'completed'");
  } else if (filter === 'upcoming') {
    conditions.push('deadline >= NOW()');
    conditions.push("status != 'completed'");
  }

  const [rows] = await pool.query(
    `SELECT * FROM tasks WHERE ${conditions.join(' AND ')} ORDER BY deadline ASC`,
    params
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { title, deadline, subject_id } = req.body;
  if (!title || !deadline) {
    return res.status(400).json({ error: 'Title and deadline are required' });
  }
  const [result] = await pool.query(
    'INSERT INTO tasks (user_id, subject_id, title, deadline, status) VALUES (?, ?, ?, ?, ?)',
    [req.userId, subject_id || null, title, deadline, 'pending']
  );
  res.status(201).json({
    id: result.insertId,
    user_id: req.userId,
    subject_id: subject_id || null,
    title,
    deadline,
    status: 'pending'
  });
});

router.put('/:id', async (req, res) => {
  const { title, deadline, subject_id, status } = req.body;
  const [existing] = await pool.query(
    'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
    [req.params.id, req.userId]
  );
  if (existing.length === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }
  const task = existing[0];
  const updated = {
    title: title ?? task.title,
    deadline: deadline ?? task.deadline,
    subject_id: subject_id !== undefined ? subject_id : task.subject_id,
    status: status ?? task.status
  };
  await pool.query(
    'UPDATE tasks SET title = ?, deadline = ?, subject_id = ?, status = ? WHERE id = ? AND user_id = ?',
    [updated.title, updated.deadline, updated.subject_id, updated.status, req.params.id, req.userId]
  );
  res.json({ id: Number(req.params.id), user_id: req.userId, ...updated });
});

router.delete('/:id', async (req, res) => {
  const [result] = await pool.query(
    'DELETE FROM tasks WHERE id = ? AND user_id = ?',
    [req.params.id, req.userId]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.status(204).send();
});

export default router;
