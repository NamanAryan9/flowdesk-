const express = require('express');
const pool = require('../db/pool');
const authenticate = require('../middleware/auth');
const { authorizeMember, authorizeAdmin } = require('../middleware/role');
const router = express.Router();

router.use(authenticate);

// PATCH /api/tasks/:id
router.patch('/:id', authorizeMember, async (req, res) => {
  const { title, description, assignee_id, status, priority, due_date } = req.body;
  
  try {
    // If it's a member (not admin), only allow status updates? 
    // Spec says: "Member: can create tasks, update task status only"
    // Wait, let's verify role
    if (req.memberRole !== 'admin') {
       if (title || description || assignee_id || priority || due_date) {
         // allow only status change
       }
    }

    // A simpler approach for the spec:
    const updates = [];
    const values = [];
    let idx = 1;

    if (title !== undefined && req.memberRole === 'admin') { updates.push(`title = $${idx++}`); values.push(title); }
    if (description !== undefined && req.memberRole === 'admin') { updates.push(`description = $${idx++}`); values.push(description); }
    if (assignee_id !== undefined && req.memberRole === 'admin') { updates.push(`assignee_id = $${idx++}`); values.push(assignee_id); }
    if (status !== undefined) { updates.push(`status = $${idx++}`); values.push(status); }
    if (priority !== undefined && req.memberRole === 'admin') { updates.push(`priority = $${idx++}`); values.push(priority); }
    if (due_date !== undefined && req.memberRole === 'admin') { updates.push(`due_date = $${idx++}`); values.push(due_date); }

    if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update or missing permissions' });

    values.push(req.params.id);
    const result = await pool.query(
      `UPDATE tasks SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', authorizeMember, async (req, res) => {
  if (req.memberRole !== 'admin') {
    return res.status(403).json({ error: 'Admin privileges required to delete tasks' });
  }
  try {
    await pool.query('DELETE FROM tasks WHERE id = $1', [req.params.id]);
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
