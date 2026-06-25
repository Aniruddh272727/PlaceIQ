const express = require('express');
const r = express.Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/mainController');
r.use(protect);
r.post('/generate', c.generateAI);
r.get('/latest',    c.getLatestAI);
module.exports = r;
