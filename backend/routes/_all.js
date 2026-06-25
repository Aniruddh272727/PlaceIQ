// routes/projects.js
const express = require('express');
const { protect } = require('../middleware/auth');
const c = require('../controllers/mainController');

const projects = express.Router();
projects.use(protect);
projects.get('/',      c.getProjects);
projects.post('/',     c.createProject);
projects.put('/:id',   c.updateProject);
projects.delete('/:id',c.deleteProject);

// routes/resume.js
const resume = express.Router();
resume.use(protect);
resume.get('/',  c.getResume);
resume.put('/',  c.updateResume);
resume.post('/', c.updateResume);

// routes/interviews.js
const interviews = express.Router();
interviews.use(protect);
interviews.get('/',      c.getInterviews);
interviews.post('/',     c.createInterview);
interviews.put('/:id',   c.updateInterview);
interviews.delete('/:id',c.deleteInterview);

// routes/score.js
const score = express.Router();
score.use(protect);
score.get('/', c.getScore);

// routes/ai.js
const ai = express.Router();
ai.use(protect);
ai.post('/generate', c.generateAI);
ai.get('/latest',    c.getLatestAI);

// routes/dashboard.js
const dashboard = express.Router();
dashboard.use(protect);
dashboard.get('/', c.getDashboard);

module.exports = { projects, resume, interviews, score, ai, dashboard };
