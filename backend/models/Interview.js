const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company:  { type: String, required: true, trim: true },
  role:     { type: String, required: true, trim: true },
  type:     { type: String, enum: ['Technical','HR','System Design','DSA','Behavioral','Case Study','Mixed'], required: true },
  round:    { type: Number, default: 1 },
  date:     { type: Date, required: true },
  outcome:  { type: String, enum: ['Selected','Rejected','Pending','On Hold','Withdrew'], default: 'Pending' },
  scores: {
    technical:      { type: Number, min: 0, max: 10, default: 0 },
    communication:  { type: Number, min: 0, max: 10, default: 0 },
    problemSolving: { type: Number, min: 0, max: 10, default: 0 },
    behavioural:    { type: Number, min: 0, max: 10, default: 0 },
    systemDesign:   { type: Number, min: 0, max: 10, default: 0 }
  },
  questionsAsked:   [{ type: String }],
  feedback:         { type: String, default: '' },
  improvementAreas: [{ type: String }],
  duration:         { type: Number, default: 60 },
  overallRating:    { type: Number, min: 0, max: 10, default: 0 }
}, { timestamps: true });

interviewSchema.index({ user: 1, date: -1 });
module.exports = mongoose.model('Interview', interviewSchema);
