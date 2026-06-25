const express = require('express');
const r = express.Router();
const { protect } = require('../middleware/auth');
const { getMe, updateProfile } = require('../controllers/authController');
r.get('/me',     protect, getMe);
r.put('/me',     protect, updateProfile);
module.exports = r;
