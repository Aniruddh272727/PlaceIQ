const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  sections: {
    contactInfo:    { type: Boolean, default: false },
    summary:        { type: Boolean, default: false },
    education:      { type: Boolean, default: false },
    experience:     { type: Boolean, default: false },
    projects:       { type: Boolean, default: false },
    skills:         { type: Boolean, default: false },
    achievements:   { type: Boolean, default: false },
    certifications: { type: Boolean, default: false }
  },
  atsScore:          { type: Number, default: 0, min: 0, max: 100 },
  keywordDensity:    { type: Number, default: 0, min: 0, max: 100 },
  impactStatements:  { type: Number, default: 0 },
  actionVerbs:       { type: Number, default: 0 },
  totalPages:        { type: Number, default: 1 },
  technicalKeywords: [{ type: String }],
  aiAnalysis: {
    strengths:       [{ type: String }],
    weaknesses:      [{ type: String }],
    suggestions:     [{ type: String }],
    missingKeywords: [{ type: String }],
    analyzedAt:      { type: Date }
  },
  computedScore: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
