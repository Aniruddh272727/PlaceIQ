const express = require('express');
const r = express.Router();
const multer = require('multer');
const { protect } = require('../middleware/auth');
const c = require('../controllers/mainController');
const { analyzeResume } = require('../controllers/resumeController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'), false);
  }
});

r.use(protect);
r.get('/',        c.getResume);
r.put('/',        c.updateResume);
r.post('/',       c.updateResume);
r.post('/analyze', upload.single('resume'), analyzeResume);
module.exports = r;
