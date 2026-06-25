// ─── PROJECTS ────────────────────────────────────────────────────────
const Project  = require('../models/Project');
const Resume   = require('../models/Resume');
const Interview = require('../models/Interview');
const AIInsight = require('../models/AIInsight');
const User     = require('../models/User');
const { scoreProjects, scoreResume, scoreInterviews, computeFullScore, generateNextActions } = require('../services/scoringService');
const { generateFullAnalysis } = require('../services/grokService');

// Projects
exports.getProjects = async (req, res, next) => {
  try {
    const [projects, score] = await Promise.all([
      Project.find({ user: req.user._id }).sort({ createdAt: -1 }),
      scoreProjects(req.user._id)
    ]);
    res.json({ success: true, data: { projects, score } });
  } catch (err) { next(err); }
};

exports.createProject = async (req, res, next) => {
  try {
    if (req.body.techStack && typeof req.body.techStack === 'string')
      req.body.techStack = req.body.techStack.split(',').map(t => t.trim()).filter(Boolean);
    const project = await Project.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, message: 'Project added!', data: project });
  } catch (err) { next(err); }
};

exports.updateProject = async (req, res, next) => {
  try {
    if (req.body.techStack && typeof req.body.techStack === 'string')
      req.body.techStack = req.body.techStack.split(',').map(t => t.trim()).filter(Boolean);
    const project = await Project.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
    if (!project) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: project });
  } catch (err) { next(err); }
};

exports.deleteProject = async (req, res, next) => {
  try {
    await Project.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) { next(err); }
};

// Resume
exports.getResume = async (req, res, next) => {
  try {
    let resume = await Resume.findOne({ user: req.user._id });
    if (!resume) resume = await Resume.create({ user: req.user._id });
    const score = await scoreResume(req.user._id);
    res.json({ success: true, data: { resume, score } });
  } catch (err) { next(err); }
};

exports.updateResume = async (req, res, next) => {
  try {
    let resume = await Resume.findOne({ user: req.user._id });
    if (!resume) resume = new Resume({ user: req.user._id });
    Object.assign(resume, req.body);
    await resume.save();
    const score = await scoreResume(req.user._id);
    resume.computedScore = score.score;
    await resume.save();
    res.json({ success: true, message: 'Resume updated!', data: { resume, score } });
  } catch (err) { next(err); }
};

// Interviews
exports.getInterviews = async (req, res, next) => {
  try {
    const [interviews, score] = await Promise.all([
      Interview.find({ user: req.user._id }).sort({ date: -1 }),
      scoreInterviews(req.user._id)
    ]);
    res.json({ success: true, data: { interviews, score } });
  } catch (err) { next(err); }
};

exports.createInterview = async (req, res, next) => {
  try {
    const iv = await Interview.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, message: 'Interview logged!', data: iv });
  } catch (err) { next(err); }
};

exports.updateInterview = async (req, res, next) => {
  try {
    const iv = await Interview.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
    if (!iv) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: iv });
  } catch (err) { next(err); }
};

exports.deleteInterview = async (req, res, next) => {
  try {
    await Interview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) { next(err); }
};

// Score
exports.getScore = async (req, res, next) => {
  try {
    const scores = await computeFullScore(req.user._id);
    res.json({ success: true, data: scores });
  } catch (err) { next(err); }
};

// AI
exports.generateAI = async (req, res, next) => {
  try {
    const scores = await computeFullScore(req.user._id);
    const studentData = {
      name: req.user.name,
      targetRole: req.user.targetRole,
      overallScore: scores.overallScore,
      dsa: scores.sections.dsa,
      projects: scores.sections.projects,
      resume: scores.sections.resume,
      interviews: scores.sections.interviews,
      placementProbability: scores.placementProbability
    };

    const { analysis, tokensUsed, isMock } = await generateFullAnalysis(studentData);

    const insight = await AIInsight.create({
      user: req.user._id, type: 'full_analysis',
      input: studentData, analysis, tokensUsed
    });

    res.json({ success: true, data: insight, isMock });
  } catch (err) { next(err); }
};

exports.getLatestAI = async (req, res, next) => {
  try {
    const insight = await AIInsight.findOne({ user: req.user._id, type: 'full_analysis' }).sort({ generatedAt: -1 });
    res.json({ success: true, data: insight });
  } catch (err) { next(err); }
};

// Dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const scores = await computeFullScore(req.user._id);
    const nextActions = generateNextActions(scores);

    const [latestInsight, user] = await Promise.all([
      AIInsight.findOne({ user: req.user._id }).sort({ generatedAt: -1 }).select('analysis.overallSummary analysis.strengths analysis.weaknesses analysis.priorityActions generatedAt'),
      User.findById(req.user._id).select('scoreHistory streak name rollNumber')
    ]);

    // Save daily score snapshot
    const last = user.scoreHistory.at(-1);
    const isNewDay = !last || (Date.now() - new Date(last.recordedAt)) > 86400000;
    if (isNewDay) {
      user.scoreHistory.push({
        overallScore: scores.overallScore,
        dsaScore: scores.sections.dsa.score,
        projectScore: scores.sections.projects.score,
        resumeScore: scores.sections.resume.score,
        interviewScore: scores.sections.interviews.score,
        placementProbability: scores.placementProbability.overall
      });
      if (user.scoreHistory.length > 90) user.scoreHistory = user.scoreHistory.slice(-90);
      await user.save();
    }

    const scoreTrend = user.scoreHistory.slice(-10).map((h, i) => ({
      week: `W${i + 1}`, score: h.overallScore,
      dsa: h.dsaScore, projects: h.projectScore,
      resume: h.resumeScore, interviews: h.interviewScore
    }));

    res.json({
      success: true, data: {
        user: { name: user.name, rollNumber: user.rollNumber, streak: user.streak },
        scores, nextActions, scoreTrend, latestInsight
      }
    });
  } catch (err) { next(err); }
};
