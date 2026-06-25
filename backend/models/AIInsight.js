const mongoose = require('mongoose');

const aiInsightSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['full_analysis','resume_review','dsa_analysis','interview_tips','weekly_plan'], required: true },
  analysis: {
    overallSummary: { type: String, default: '' },
    strengths:      [{ type: String }],
    weaknesses:     [{ type: String }],
    skillGaps:      [{ type: String }],
    placementProbability: {
      overall:     { type: Number, default: 0 },
      maang:       { type: Number, default: 0 },
      topStartups: { type: Number, default: 0 },
      product:     { type: Number, default: 0 },
      service:     { type: Number, default: 0 }
    },
    roadmap: [{ week: Number, focus: String, tasks: [String], goals: [String] }],
    resumeSuggestions: [{ type: String }],
    interviewTips:     [{ type: String }],
    recommendedRoles:  [{ type: String }],
    priorityActions: [{
      priority: { type: String, enum: ['High','Medium','Low'] },
      action:   { type: String },
      reason:   { type: String },
      timeEstimate: { type: String }
    }],
    topicsToFocus: [{ type: String }],
    projectIdeas:  [{ type: String }]
  },
  tokensUsed:  { type: Number, default: 0 },
  generatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

aiInsightSchema.index({ user: 1, generatedAt: -1 });
module.exports = mongoose.model('AIInsight', aiInsightSchema);
