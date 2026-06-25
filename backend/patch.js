const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const now = Date.now();
const d = n => new Date(now - n * 864e5);

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const result = await User.updateOne({ email: 'shreyasmandem19@gmail.com' }, {
    $set: { scoreHistory: [
      { overallScore:22, dsaScore:20, projectScore:18, resumeScore:15, interviewScore:10, placementProbability:20, recordedAt:d(56) },
      { overallScore:35, dsaScore:32, projectScore:28, resumeScore:25, interviewScore:18, placementProbability:33, recordedAt:d(49) },
      { overallScore:48, dsaScore:46, projectScore:40, resumeScore:38, interviewScore:30, placementProbability:45, recordedAt:d(42) },
      { overallScore:60, dsaScore:58, projectScore:55, resumeScore:52, interviewScore:45, placementProbability:57, recordedAt:d(35) },
      { overallScore:70, dsaScore:68, projectScore:65, resumeScore:64, interviewScore:58, placementProbability:67, recordedAt:d(28) },
      { overallScore:78, dsaScore:76, projectScore:74, resumeScore:72, interviewScore:68, placementProbability:75, recordedAt:d(21) },
      { overallScore:84, dsaScore:82, projectScore:80, resumeScore:79, interviewScore:75, placementProbability:81, recordedAt:d(14) },
      { overallScore:88, dsaScore:87, projectScore:85, resumeScore:84, interviewScore:80, placementProbability:86, recordedAt:d(7)  },
    ]}
  });
  console.log('Updated:', result.modifiedCount, 'user');
  mongoose.disconnect();
}).catch(err => { console.error(err); process.exit(1); });
