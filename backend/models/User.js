const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const scoreEntrySchema = new mongoose.Schema({
  overallScore: { type: Number, default: 0 },
  dsaScore: { type: Number, default: 0 },
  projectScore: { type: Number, default: 0 },
  resumeScore: { type: Number, default: 0 },
  interviewScore: { type: Number, default: 0 },
  placementProbability: { type: Number, default: 0 },
  recordedAt: { type: Date, default: Date.now }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name required'], trim: true, maxlength: 100 },
  email: { type: String, required: [true, 'Email required'], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  password: { type: String, required: [true, 'Password required'], minlength: 6, select: false },
  rollNumber: { type: String, trim: true, default: '' },
  branch: { type: String, default: '' },
  college: { type: String, default: '' },
  graduationYear: { type: Number, default: () => new Date().getFullYear() + 1 },
  targetRole: { type: String, enum: ['SDE', 'Full Stack', 'ML Engineer', 'Data Analyst', 'DevOps', 'Product Manager', 'Other'], default: 'SDE' },
  targetCompanies: [{ type: String }],
  linkedinUrl: { type: String, default: '' },
  githubUrl: { type: String, default: '' },
  portfolioUrl: { type: String, default: '' },
  onboardingComplete: { type: Boolean, default: false },
  scoreHistory: [scoreEntrySchema],
  streak: {
    current: { type: Number, default: 0 },
    longest: { type: Number, default: 0 },
    lastActivity: { type: Date }
  }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

userSchema.virtual('initials').get(function () {
  return this.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
});

userSchema.set('toJSON', { virtuals: true });
module.exports = mongoose.model('User', userSchema);
