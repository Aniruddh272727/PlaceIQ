const DSAProblem = require('../models/DSAProblem');
const { scoreDSA } = require('../services/scoringService');

exports.getAll = async (req, res, next) => {
  try {
    const { difficulty, topic, status, search, page = 1, limit = 50 } = req.query;
    const q = { user: req.user._id };
    if (difficulty) q.difficulty = difficulty;
    if (topic)      q.topic = topic;
    if (status)     q.status = status;
    if (search)     q.title = { $regex: search, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [problems, total, score] = await Promise.all([
      DSAProblem.find(q).sort({ solvedAt: -1 }).skip(skip).limit(parseInt(limit)),
      DSAProblem.countDocuments(q),
      scoreDSA(req.user._id)
    ]);
    res.json({ success: true, data: { problems, total, page: parseInt(page), score } });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const problem = await DSAProblem.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, message: 'Problem added!', data: problem });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const problem = await DSAProblem.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
    if (!problem) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: problem });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const problem = await DSAProblem.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!problem) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) { next(err); }
};

exports.getStats = async (req, res, next) => {
  try {
    const [score, topicBreakdown, recentActivity] = await Promise.all([
      scoreDSA(req.user._id),
      DSAProblem.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: '$topic', count: { $sum: 1 }, easy: { $sum: { $cond: [{ $eq: ['$difficulty','Easy'] }, 1, 0] } }, medium: { $sum: { $cond: [{ $eq: ['$difficulty','Medium'] }, 1, 0] } }, hard: { $sum: { $cond: [{ $eq: ['$difficulty','Hard'] }, 1, 0] } } } }
      ]),
      DSAProblem.find({ user: req.user._id }).sort({ solvedAt: -1 }).limit(5).select('title difficulty topic solvedAt platform')
    ]);
    res.json({ success: true, data: { score, topicBreakdown, recentActivity } });
  } catch (err) { next(err); }
};

exports.bulkUpdate = async (req, res, next) => {
  try {
    const { easy = 0, medium = 0, hard = 0, topics = [] } = req.body;
    // Remove all previous bulk entries for this user
    await DSAProblem.deleteMany({ user: req.user._id, notes: '__bulk__' });

    const toCreate = [];
    const topicList = topics.length > 0 ? topics : ['Arrays'];
    const easyN  = Math.min(parseInt(easy)   || 0, 9999);
    const medN   = Math.min(parseInt(medium) || 0, 9999);
    const hardN  = Math.min(parseInt(hard)   || 0, 9999);

    for (let i = 0; i < easyN; i++)
      toCreate.push({ user: req.user._id, title: `Easy-${i+1}`,   difficulty: 'Easy',   topic: topicList[i % topicList.length], status: 'Solved', notes: '__bulk__' });
    for (let i = 0; i < medN; i++)
      toCreate.push({ user: req.user._id, title: `Medium-${i+1}`, difficulty: 'Medium', topic: topicList[i % topicList.length], status: 'Solved', notes: '__bulk__' });
    for (let i = 0; i < hardN; i++)
      toCreate.push({ user: req.user._id, title: `Hard-${i+1}`,   difficulty: 'Hard',   topic: topicList[i % topicList.length], status: 'Solved', notes: '__bulk__' });

    if (toCreate.length > 0) await DSAProblem.insertMany(toCreate);
    const score = await scoreDSA(req.user._id);
    res.json({ success: true, message: 'DSA progress saved!', data: { easy: easyN, medium: medN, hard: hardN, topics, score } });
  } catch (err) { next(err); }
};
