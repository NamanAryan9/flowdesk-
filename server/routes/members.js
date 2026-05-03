const express = require('express');
const pool = require('../db/pool');
const authenticate = require('../middleware/auth');
const { authorizeMember, authorizeAdmin } = require('../middleware/role');
const router = express.Router({ mergeParams: true });

router.use(authenticate);

// GET /api/projects/:id/members
router.get('/', authorizeMember, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, m.role, m.user_id 
       FROM members m 
       JOIN users u ON m.user_id = u.id 
       WHERE m.project_id = $1`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/projects/:id/members - invite by email
router.post('/', authorizeAdmin, async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  try {
    const userRes = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const userId = userRes.rows[0].id;

    const existing = await pool.query(
      'SELECT * FROM members WHERE user_id = $1 AND project_id = $2',
      [userId, req.params.id]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'User is already a member' });
    }

    await pool.query(
      "INSERT INTO members (user_id, project_id, role) VALUES ($1, $2, 'member')",
      [userId, req.params.id]
    );

    res.status(201).json({ message: 'Member added successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/projects/:id/members/:userId
router.delete('/:userId', authorizeAdmin, async (req, res) => {
  if (req.params.userId === req.user.id.toString()) {
    return res.status(400).json({ error: 'Cannot remove yourself' });
  }

  try {
    await pool.query('DELETE FROM members WHERE user_id = $1 AND project_id = $2', [req.params.userId, req.params.id]);
    res.json({ message: 'Member removed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/projects/:id/members/:userId - update role
router.patch('/:userId', authorizeAdmin, async (req, res) => {
  const { role } = req.body;
  if (!['admin', 'member'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  if (req.params.userId === req.user.id.toString()) {
    return res.status(400).json({ error: 'Cannot change your own role' });
  }

  try {
    const result = await pool.query(
      'UPDATE members SET role = $1 WHERE user_id = $2 AND project_id = $3 RETURNING *',
      [role, req.params.userId, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Member not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
