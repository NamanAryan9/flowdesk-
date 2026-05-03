const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const pool = require('./db/pool');
const authRoutes = require('./routes/auth');
const projectsRoutes = require('./routes/projects');
const tasksRoutes = require('./routes/tasks');
const tasksStandaloneRoutes = require('./routes/tasksStandalone');
const membersRoutes = require('./routes/members');
const authenticate = require('./middleware/auth');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/projects/:id/tasks', tasksRoutes);
app.use('/api/projects/:id/members', membersRoutes);
app.use('/api/tasks', tasksStandaloneRoutes);

// Dashboard Route
app.get('/api/dashboard', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Stats
    const statsQuery = await pool.query(
      `SELECT 
        COUNT(t.id) as total_tasks,
        COUNT(CASE WHEN t.status = 'in_progress' THEN 1 END) as in_progress,
        COUNT(CASE WHEN t.status = 'done' THEN 1 END) as done,
        COUNT(CASE WHEN t.due_date < CURRENT_DATE AND t.status != 'done' THEN 1 END) as overdue
       FROM tasks t
       JOIN members m ON t.project_id = m.project_id
       WHERE m.user_id = $1`,
      [userId]
    );

    // Recent activity (last 10 tasks modified/created in user's projects)
    const activityQuery = await pool.query(
      `SELECT t.id, t.title, t.status, t.project_id, p.name as project_name, t.created_at
       FROM tasks t
       JOIN projects p ON t.project_id = p.id
       JOIN members m ON p.id = m.project_id
       WHERE m.user_id = $1
       ORDER BY t.created_at DESC
       LIMIT 10`,
      [userId]
    );

    res.json({
      stats: statsQuery.rows[0],
      activity: activityQuery.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
