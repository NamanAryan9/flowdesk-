const pool = require('../db/pool');

const authorizeAdmin = async (req, res, next) => {
  const { id: projectId } = req.params;
  const userId = req.user.id;

  try {
    const result = await pool.query(
      'SELECT role FROM members WHERE user_id = $1 AND project_id = $2',
      [userId, projectId]
    );

    if (result.rows.length === 0 || result.rows[0].role !== 'admin') {
      return res.status(403).json({ error: 'Admin privileges required' });
    }

    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const authorizeMember = async (req, res, next) => {
  let projectId = req.params.id;
  const userId = req.user.id;

  if (req.baseUrl.includes('tasks') && req.params.id) {
    // If it's updating/deleting a task, we need the project_id from the task first
    try {
      const taskRes = await pool.query('SELECT project_id FROM tasks WHERE id = $1', [req.params.id]);
      if (taskRes.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
      projectId = taskRes.rows[0].project_id;
    } catch (err) {
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  try {
    const result = await pool.query(
      'SELECT role FROM members WHERE user_id = $1 AND project_id = $2',
      [userId, projectId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ error: 'Project membership required' });
    }

    // Attach role to req so later middleware/route can use it if needed
    req.memberRole = result.rows[0].role;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { authorizeAdmin, authorizeMember };
