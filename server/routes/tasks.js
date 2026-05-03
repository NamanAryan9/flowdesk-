const express = require('express');
const pool = require('../db/pool');
const authenticate = require('../middleware/auth');
const { authorizeMember, authorizeAdmin } = require('../middleware/role');
const router = express.Router({ mergeParams: true }); // to access :id from parent router

router.use(authenticate);

// GET /api/projects/:id/tasks
router.get('/', authorizeMember, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, u.name as assignee_name, u.email as assignee_email
       FROM tasks t
       LEFT JOIN users u ON t.assignee_id = u.id
       WHERE t.project_id = $1
       ORDER BY t.created_at DESC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/projects/:id/tasks
router.post('/', authorizeMember, async (req, res) => {
  const { title, description, assignee_id, status, priority, due_date } = req.body;
  if (!title || !status || !priority) {
    return res.status(400).json({ error: 'Title, status, and priority are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO tasks (title, description, project_id, assignee_id, status, priority, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, description, req.params.id, assignee_id || null, status, priority, due_date || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
