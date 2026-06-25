const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  techStack: [{ type: String, trim: true }],
  complexity: { type: String, enum: ['Basic','Intermediate','Advanced'], required: true },
  category: { type: String, enum: ['Web App','Mobile App','ML/AI','Data Science','DevOps','CLI Tool','API/Backend','Other'], default: 'Web App' },
  githubUrl: { type: String, default: '' },
  liveUrl: { type: String, default: '' },
  isDeployed: { type: Boolean, default: false },
  hasUsers: { type: Boolean, default: false },
  userCount: { type: Number, default: 0 },
  highlights: [{ type: String }],
  status: { type: String, enum: ['Completed','In Progress','Planned'], default: 'Completed' }
}, { timestamps: true });

projectSchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model('Project', projectSchema);
