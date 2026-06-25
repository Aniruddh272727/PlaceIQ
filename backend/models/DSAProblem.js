const mongoose = require('mongoose');

const dsaSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  platform: { type: String, enum: ['LeetCode','HackerRank','CodeForces','GeeksForGeeks','CodeChef','InterviewBit','Other'], default: 'LeetCode' },
  difficulty: { type: String, enum: ['Easy','Medium','Hard'], required: true },
  topic: {
    type: String,
    enum: ['Arrays','Strings','Linked List','Stack','Queue','Trees','Graphs','Dynamic Programming','Recursion','Backtracking','Binary Search','Sorting','Hashing','Heaps','Tries','Greedy','Math','Bit Manipulation','Two Pointers','Sliding Window','Other'],
    required: true
  },
  status: { type: String, enum: ['Solved','Attempted','Revisit'], default: 'Solved' },
  timeTaken: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  url: { type: String, default: '' },
  solvedAt: { type: Date, default: Date.now }
}, { timestamps: true });

dsaSchema.index({ user: 1, solvedAt: -1 });
dsaSchema.index({ user: 1, topic: 1 });
module.exports = mongoose.model('DSAProblem', dsaSchema);
