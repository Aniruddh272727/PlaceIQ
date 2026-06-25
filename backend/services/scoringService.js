const DSAProblem = require('../models/DSAProblem');
const Project    = require('../models/Project');
const Resume     = require('../models/Resume');
const Interview  = require('../models/Interview');

const CORE_TOPICS = ['Arrays','Strings','Linked List','Stack','Queue','Trees','Graphs','Dynamic Programming','Recursion','Binary Search','Sorting','Hashing','Heaps','Two Pointers','Sliding Window','Greedy','Backtracking','Bit Manipulation','Math','Tries'];

const scoreDSA = async (userId) => {
  const problems = await DSAProblem.find({ user: userId, status: { $in: ['Solved'] } });
  if (!problems.length) return { score: 0, breakdown: { volume: 0, topicCoverage: 0, consistency: 0 }, raw: { easy: 0, medium: 0, hard: 0, total: 0, coveredTopics: 0, recentProblems: 0 } };

  const easy   = problems.filter(p => p.difficulty === 'Easy').length;
  const medium = problems.filter(p => p.difficulty === 'Medium').length;
  const hard   = problems.filter(p => p.difficulty === 'Hard').length;

  const coveredTopics = new Set(problems.map(p => p.topic)).size;
  const topicCoverage = Math.min(100, (coveredTopics / CORE_TOPICS.length) * 100);

  const thirtyAgo = new Date(Date.now() - 30 * 864e5);
  const recentProblems = problems.filter(p => p.solvedAt >= thirtyAgo).length;
  const consistencyScore = Math.min(100, (recentProblems / 20) * 100);

  const volumeScore = Math.min(100, (Math.min(easy,50)/50)*20 + (Math.min(medium,100)/100)*50 + (Math.min(hard,30)/30)*30);

  const score = Math.round(volumeScore*0.4 + topicCoverage*0.35 + consistencyScore*0.25);
  return {
    score: Math.min(100, score),
    breakdown: { volume: Math.round(volumeScore), topicCoverage: Math.round(topicCoverage), consistency: Math.round(consistencyScore) },
    raw: { easy, medium, hard, total: problems.length, coveredTopics, recentProblems }
  };
};

const scoreProjects = async (userId) => {
  const projects = await Project.find({ user: userId, status: 'Completed' });
  if (!projects.length) return { score: 0, breakdown: { count:0,complexity:0,diversity:0,deployment:0,realWorld:0 }, raw: { total:0,deployed:0,withUsers:0,uniqueTech:0 } };

  const countScore       = Math.min(100, (projects.length / 5) * 100);
  const cMap             = { Basic: 1, Intermediate: 2, Advanced: 3 };
  const avgC             = projects.reduce((s,p) => s + cMap[p.complexity], 0) / projects.length;
  const complexityScore  = ((avgC - 1) / 2) * 100;
  const allTech          = new Set(projects.flatMap(p => p.techStack));
  const diversityScore   = Math.min(100, (allTech.size / 15) * 100);
  const deployed         = projects.filter(p => p.isDeployed).length;
  const deploymentScore  = (deployed / projects.length) * 100;
  const withUsers        = projects.filter(p => p.hasUsers).length;
  const usageScore       = (withUsers / projects.length) * 100;

  const score = Math.round(countScore*0.2 + complexityScore*0.3 + diversityScore*0.15 + deploymentScore*0.25 + usageScore*0.1);
  return {
    score: Math.min(100, score),
    breakdown: { count: Math.round(countScore), complexity: Math.round(complexityScore), diversity: Math.round(diversityScore), deployment: Math.round(deploymentScore), realWorld: Math.round(usageScore) },
    raw: { total: projects.length, deployed, withUsers, uniqueTech: allTech.size }
  };
};

const scoreResume = async (userId) => {
  const resume = await Resume.findOne({ user: userId });
  if (!resume) return { score: 0, breakdown: { sections:0,ats:0,keywords:0,impact:0 }, raw: {} };

  const keys = Object.keys(resume.sections);
  const done = keys.filter(k => resume.sections[k]).length;
  const sectionScore = (done / keys.length) * 100;
  const atsScore     = resume.atsScore || 0;
  const keywordScore = resume.keywordDensity || 0;
  const impactScore  = Math.min(100, (resume.impactStatements / 10) * 100);

  const score = Math.round(sectionScore*0.25 + atsScore*0.35 + keywordScore*0.2 + impactScore*0.2);
  return {
    score: Math.min(100, score),
    breakdown: { sections: Math.round(sectionScore), ats: Math.round(atsScore), keywords: Math.round(keywordScore), impact: Math.round(impactScore) },
    raw: { completedSections: done, totalSections: keys.length, atsScore: resume.atsScore, impactStatements: resume.impactStatements }
  };
};

const scoreInterviews = async (userId) => {
  const interviews = await Interview.find({ user: userId });
  if (!interviews.length) return { score: 0, breakdown: { volume:0,technical:0,communication:0,problemSolving:0,behavioural:0 }, raw: { total:0,selected:0,rejected:0,successRate:0 } };

  const volumeScore    = Math.min(100, (interviews.length / 10) * 100);
  const avg = key => interviews.reduce((s,i) => s + (i.scores[key]||0), 0) / interviews.length;
  const technicalScore = (avg('technical')    / 10) * 100;
  const commScore      = (avg('communication')/ 10) * 100;
  const probScore      = (avg('problemSolving')/ 10) * 100;
  const behScore       = (avg('behavioural')  / 10) * 100;

  const done     = interviews.filter(i => ['Selected','Rejected'].includes(i.outcome));
  const selected = interviews.filter(i => i.outcome === 'Selected').length;
  const successRate = done.length > 0 ? (selected / done.length) * 100 : 50;

  const score = Math.round(volumeScore*0.15 + technicalScore*0.3 + commScore*0.2 + probScore*0.2 + behScore*0.1 + successRate*0.05);
  return {
    score: Math.min(100, score),
    breakdown: { volume: Math.round(volumeScore), technical: Math.round(technicalScore), communication: Math.round(commScore), problemSolving: Math.round(probScore), behavioural: Math.round(behScore) },
    raw: { total: interviews.length, selected, rejected: done.length - selected, successRate: Math.round(successRate) }
  };
};

const computeFullScore = async (userId) => {
  const [dsa, projects, resume, interviews] = await Promise.all([
    scoreDSA(userId), scoreProjects(userId), scoreResume(userId), scoreInterviews(userId)
  ]);

  const overallScore = Math.min(100, Math.round(dsa.score*0.35 + projects.score*0.25 + resume.score*0.2 + interviews.score*0.2));

  const placementProbability = {
    overall:     Math.min(95, Math.round(overallScore * 0.95)),
    maang:       Math.min(90, Math.round((dsa.score*0.45 + projects.score*0.2 + resume.score*0.15 + interviews.score*0.2) * 0.85)),
    topStartups: Math.min(95, Math.round((dsa.score*0.3 + projects.score*0.35 + resume.score*0.2 + interviews.score*0.15) * 0.95)),
    product:     Math.min(95, Math.round(dsa.score*0.25 + projects.score*0.35 + resume.score*0.25 + interviews.score*0.15)),
    service:     Math.min(98, Math.round((dsa.score*0.25 + projects.score*0.2 + resume.score*0.3 + interviews.score*0.25) * 1.1))
  };

  const roleFit = [
    { name: 'SDE-I',              score: Math.round(dsa.score*0.5  + projects.score*0.3  + interviews.score*0.2) },
    { name: 'Full Stack Dev',     score: Math.round(projects.score*0.55 + dsa.score*0.25 + interviews.score*0.2) },
    { name: 'ML Engineer',        score: Math.round(dsa.score*0.4  + projects.score*0.45 + interviews.score*0.15) },
    { name: 'Data Analyst',       score: Math.round(projects.score*0.4 + dsa.score*0.3   + interviews.score*0.3) },
    { name: 'DevOps Engineer',    score: Math.round(projects.score*0.5 + dsa.score*0.2   + interviews.score*0.3) },
  ].sort((a,b) => b.score - a.score).slice(0,3);

  const dataPoints = (dsa.raw.total>0?25:0) + (projects.raw.total>0?25:0) + (resume.raw.completedSections>0?25:0) + (interviews.raw.total>0?25:0);
  const confidence = dataPoints >= 100 ? { level:'High', percentage:92 } : dataPoints >= 75 ? { level:'Medium-High', percentage:78 } : dataPoints >= 50 ? { level:'Medium', percentage:62 } : { level:'Low', percentage:40 };

  return { overallScore, confidence, sections: { dsa, projects, resume, interviews }, placementProbability, roleFit, computedAt: new Date() };
};

const generateNextActions = (scores) => {
  const actions = [];
  const { dsa, projects, resume, interviews } = scores.sections;

  if (dsa.raw.medium < 50)       actions.push({ area:'DSA',        priority:'High',   action:'Solve 10 Medium problems this week',              tag:'dsa',       effort:'5-7 hrs' });
  if (dsa.raw.coveredTopics < 10) actions.push({ area:'DSA',        priority:'High',   action:'Cover Dynamic Programming fundamentals',          tag:'dsa',       effort:'4-6 hrs' });
  if (dsa.breakdown.consistency<50) actions.push({ area:'DSA',     priority:'Medium', action:'Maintain daily streak — 1 problem per day',       tag:'dsa',       effort:'30 min/day' });
  if (projects.raw.total < 3)    actions.push({ area:'Projects',   priority:'High',   action:'Build a full-stack project with deployment',      tag:'project',   effort:'2-3 weeks' });
  if (projects.raw.deployed===0) actions.push({ area:'Projects',   priority:'High',   action:'Deploy at least 1 project live (Vercel/Netlify)', tag:'project',   effort:'2-3 hrs' });
  if (resume.breakdown.ats < 60) actions.push({ area:'Resume',     priority:'High',   action:'Optimize resume with target role ATS keywords',   tag:'resume',    effort:'2-3 hrs' });
  if (resume.breakdown.impact<50) actions.push({ area:'Resume',    priority:'Medium', action:'Add quantified impact statements (X% improvement)',tag:'resume',   effort:'1-2 hrs' });
  if (interviews.raw.total < 5)  actions.push({ area:'Interviews', priority:'High',   action:'Complete 2 mock technical interview sessions',    tag:'interview', effort:'3-4 hrs' });
  if (interviews.breakdown.communication < 60) actions.push({ area:'Interviews', priority:'Medium', action:'Practice STAR method for behavioral questions', tag:'interview', effort:'1-2 hrs' });

  const pMap = { High:0, Medium:1, Low:2 };
  return actions.sort((a,b) => pMap[a.priority] - pMap[b.priority]).slice(0,8);
};

module.exports = { computeFullScore, scoreDSA, scoreProjects, scoreResume, scoreInterviews, generateNextActions };
