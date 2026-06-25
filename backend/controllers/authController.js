const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

const sanitizeUser = (user) => ({
  _id: user._id, name: user.name, email: user.email,
  rollNumber: user.rollNumber, branch: user.branch, college: user.college,
  graduationYear: user.graduationYear, targetRole: user.targetRole,
  githubUrl: user.githubUrl, linkedinUrl: user.linkedinUrl,
  onboardingComplete: user.onboardingComplete, streak: user.streak,
  initials: user.initials, createdAt: user.createdAt
});

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, rollNumber, branch, college, graduationYear } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    if (password.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'An account with this email already exists.' });

    const user = await User.create({ name, email, password, rollNumber, branch, college, graduationYear });
    res.status(201).json({ success: true, message: 'Account created!', token: signToken(user._id), user: sanitizeUser(user) });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required.' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });

    res.json({ success: true, message: 'Login successful!', token: signToken(user._id), user: sanitizeUser(user) });
  } catch (err) { next(err); }
};

exports.getMe = async (req, res) => {
  res.json({ success: true, user: sanitizeUser(req.user) });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name','rollNumber','branch','college','graduationYear','targetRole','linkedinUrl','githubUrl','portfolioUrl','targetCompanies'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) { next(err); }
};
