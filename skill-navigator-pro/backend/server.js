const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');
const dns = require("dns");

dns.setServers(["1.1.1.1", "8.8.8.8"]);


if (!process.env.JWT_SECRET) {
  console.error('FATAL ERROR: JWT_SECRET is not defined.');
  process.exit(1);
}

const authRoutes = require('./routes/auth');
const progressRoutes = require('./routes/progress');
const skillsRoutes = require('./routes/skills');
const roadmapRoutes = require('./routes/roadmap');
const microSkillsRoutes = require('./routes/microSkills');
const projectsRoutes = require('./routes/projects');
const learningRoutes = require('./routes/learning');

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:8080', 'http://localhost:8081', process.env.FRONTEND_URL || 'http://localhost:8080'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/micro-skills', microSkillsRoutes);
app.use('/api/project', projectsRoutes);
app.use('/api/learning', learningRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Server Config
const PORT = process.env.PORT || 5001;

// Connect to Database and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} - with AI Learning Service 2.0`);
  });
});

