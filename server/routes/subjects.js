import express from 'express';
import pool from '../db.js';
import authenticate from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM subjects WHERE user_id = ? ORDER BY created_at DESC',
    [req.userId]
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const [result] = await pool.query(
    'INSERT INTO subjects (user_id, name) VALUES (?, ?)',
    [req.userId, name]
  );
  res.status(201).json({ id: result.insertId, user_id: req.userId, name });
});

router.delete('/:id', async (req, res) => {
  const [result] = await pool.query(
    'DELETE FROM subjects WHERE id = ? AND user_id = ?',
    [req.params.id, req.userId]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Subject not found' });
  }
  res.status(204).send();
});

export default router;
