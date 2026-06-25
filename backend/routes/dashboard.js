const express = require('express');
const r = express.Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/mainController');
r.use(protect);
r.get('/', c.getDashboard);
module.exports = r;
