const express = require('express');
const pool = require('../db/pool');
const authenticate = require('../middleware/auth');
const { authorizeAdmin } = require('../middleware/role');
const router = express.Router();

router.use(authenticate);

// GET /api/projects - all projects user is member of
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, m.role,
        (SELECT count(*) FROM tasks t WHERE t.project_id = p.id) as total_tasks,
        (SELECT count(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'done') as done_tasks
       FROM projects p
       JOIN members m ON p.id = m.project_id
       WHERE m.user_id = $1
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/projects - create project
router.post('/', async (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  try {
    await pool.query('BEGIN');
    const projectRes = await pool.query(
      'INSERT INTO projects (name, description, owner_id) VALUES ($1, $2, $3) RETURNING *',
      [name, description, req.user.id]
    );
    const project = projectRes.rows[0];

    await pool.query(
      "INSERT INTO members (user_id, project_id, role) VALUES ($1, $2, 'admin')",
      [req.user.id, project.id]
    );

    await pool.query('COMMIT');
    res.status(201).json(project);
  } catch (err) {
    await pool.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/projects/:id - project detail + members
router.get('/:id', async (req, res) => {
  const projectId = req.params.id;

  try {
    const memberCheck = await pool.query(
      'SELECT role FROM members WHERE user_id = $1 AND project_id = $2',
      [req.user.id, projectId]
    );

    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const projectRes = await pool.query('SELECT * FROM projects WHERE id = $1', [projectId]);
    const membersRes = await pool.query(
      `SELECT u.id, u.name, u.email, m.role, m.user_id 
       FROM members m 
       JOIN users u ON m.user_id = u.id 
       WHERE m.project_id = $1`,
      [projectId]
    );

    const project = projectRes.rows[0];
    project.members = membersRes.rows;
    project.userRole = memberCheck.rows[0].role;
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/projects/:id - admin only
router.delete('/:id', authorizeAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM projects WHERE id = $1', [req.params.id]);
    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
