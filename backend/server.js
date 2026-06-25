const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Security
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
const aiLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 30,
  message: { success: false, message: 'AI rate limit reached. Try again in an hour.' }
});
app.use('/api/', limiter);
app.use('/api/ai', aiLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// Static
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/users',      require('./routes/users'));
app.use('/api/dsa',        require('./routes/dsa'));
app.use('/api/projects',   require('./routes/projects'));
app.use('/api/resume',     require('./routes/resume'));
app.use('/api/interviews', require('./routes/interviews'));
app.use('/api/score',      require('./routes/score'));
app.use('/api/ai',         require('./routes/ai'));
app.use('/api/dashboard',  require('./routes/dashboard'));

// Health check
app.get('/api/health', (req, res) => res.json({ success: true, message: 'PlaceIQ API ✅', env: process.env.NODE_ENV }));

// Error handler
app.use(require('./middleware/errorHandler'));

// Start
const connectAndListen = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/placeiq');
    console.log('✅ MongoDB connected');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 PlaceIQ backend running → http://localhost:${PORT}`));
  } catch (err) {
    console.error('❌ MongoDB failed:', err.message);
    process.exit(1);
  }
};

connectAndListen();
module.exports = app;
