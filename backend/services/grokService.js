const axios = require('axios');

// Groq API — free tier, extremely generous limits
const callGroq = async (messages, maxTokens = 2000) => {
  const apiKey = process.env.GROK_API_KEY;
  const apiUrl = process.env.GROK_API_URL || 'https://api.groq.com/openai/v1';

  if (!apiKey || apiKey === 'your_grok_api_key_here') {
    return { content: null, tokensUsed: 0, isMock: true };
  }

  const response = await axios.post(
    `${apiUrl}/chat/completions`,
    {
      model: 'llama-3.3-70b-versatile',
      messages,
      max_tokens: maxTokens,
      temperature: 0.7,
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 60000,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    tokensUsed: response.data.usage?.total_tokens || 0,
    isMock: false,
  };
};

const parseJSON = (content) => {
  try {
    return JSON.parse(content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim());
  } catch {
    const m = content.match(/\{[\s\S]*\}/);
    if (m) try { return JSON.parse(m[0]); } catch {}
    return null;
  }
};

const getMockAnalysis = (studentData) => ({
  overallSummary: `Based on your profile, you have a solid foundation with ${studentData.dsa?.raw?.total || 0} DSA problems solved and ${studentData.projects?.raw?.total || 0} projects built. Your interview performance is strong but resume ATS score needs immediate attention. Focus on Dynamic Programming gaps and resume optimization for maximum placement impact.`,
  strengths: [
    `Strong interview performance with ${studentData.interviews?.score || 0}/100 score`,
    `Diverse tech stack across ${studentData.projects?.raw?.uniqueTech || 0} technologies`,
    `Consistent problem-solving approach`,
    `Deployed projects showing real-world execution`,
  ],
  weaknesses: [
    `Dynamic Programming coverage is critically low — major MAANG interview gap`,
    `Resume ATS score of ${studentData.resume?.breakdown?.ats || 0} is limiting recruiter callbacks`,
    `Hard problem count below MAANG threshold of 25+`,
    `Missing quantified impact statements in resume`,
  ],
  skillGaps: [
    'Dynamic Programming — appears in 80% of MAANG screenings',
    'System Design fundamentals — no logs found',
    'Graph algorithms (BFS/DFS/Topological sort)',
    'Resume keyword optimization for ATS systems',
  ],
  placementProbability: {
    overall: studentData.overallScore || 0,
    maang: Math.round((studentData.overallScore || 0) * 0.45),
    topStartups: Math.round((studentData.overallScore || 0) * 0.92),
    product: Math.round((studentData.overallScore || 0) * 1.05),
    service: Math.min(98, Math.round((studentData.overallScore || 0) * 1.15)),
    reasoning: 'Scores weighted by company-specific hiring criteria and your module performance',
  },
  roadmap: [
    { week: 1, focus: 'Resume Overhaul + DP Foundations', tasks: ['Rewrite all resume bullet points with metrics format', 'Solve 5 DP problems: Fibonacci, Coin Change variants', 'Solve 5 more DP problems: Knapsack variants', 'Upload updated resume and re-check ATS score'], goals: ['Resume ATS score above 75', 'Complete 10 DP problems'] },
    { week: 2, focus: 'Graphs + Mock Technical Interview', tasks: ['Solve 5 Graph problems: BFS/DFS', 'Solve 5 Graph problems: Topological sort', 'Conduct 1 full mock technical interview', 'Log interview scores in PlaceIQ'], goals: ['Cover Graph topic fully', 'Mock interview score above 7/10'] },
    { week: 3, focus: 'Hard Problems + System Design', tasks: ['Attempt 3 Hard LeetCode problems', 'Study system design: Design URL shortener', 'Mock system design interview', 'Revise weakest DSA topics from PlaceIQ analytics'], goals: ['Hard problem count above 15', 'Complete 1 system design mock'] },
    { week: 4, focus: 'Applications + Final Polish', tasks: ['Apply to 10 target companies using optimized resume', 'Finalize all GitHub READMEs with demo GIFs', 'Conduct 2 HR behavioral round mocks', 'Full PlaceIQ score review — target 80+'], goals: ['10 applications submitted', 'Overall PlaceIQ score above 80'] },
  ],
  resumeSuggestions: [
    "Add quantified metrics: 'Reduced load time by 40%' not 'Improved performance'",
    "Include missing ATS keywords: REST API, CI/CD, Docker, Agile",
    "Replace weak verbs (worked on, helped) with impact verbs (engineered, architected, optimized)",
    "Add Work Experience section — internships, freelance, open source all count",
    "Move Certifications above Projects — improves ATS ranking significantly",
  ],
  interviewTips: [
    'Always verbalize your thought process before writing any code',
    'For behavioral questions, use STAR format: Situation, Task, Action, Result',
    'Your technical score is strong — focus on system design which is missing from your log',
    'Practice explaining your projects end-to-end — it will come up in every interview',
  ],
  recommendedRoles: ['Full Stack Developer (82% match)', 'SDE-I (74% match)', 'ML Engineer (68% match)'],
  priorityActions: [
    { priority: 'High', action: 'Solve 15 DP problems in next 2 weeks', reason: 'DP appears in 80% of MAANG screening rounds and is your biggest gap', timeEstimate: '10 hours total' },
    { priority: 'High', action: 'Rewrite 4 resume bullet points with metrics', reason: 'ATS score will jump significantly with quantified statements', timeEstimate: '2 hours' },
    { priority: 'Medium', action: 'Log a system design mock interview', reason: 'System design is completely missing from your interview history', timeEstimate: '3 hours' },
    { priority: 'Medium', action: 'Deploy remaining projects with live URLs', reason: 'Deployed projects score 25% higher in portfolio evaluation', timeEstimate: '4 hours' },
  ],
  topicsToFocus: ['Dynamic Programming', 'Graph Algorithms', 'System Design', 'Binary Search Trees', 'Sliding Window'],
  projectIdeas: [
    'Real-time chat app with Socket.io + Redis (shows backend depth)',
    'ML-powered resume screener using Python + FastAPI',
    'Distributed URL shortener with rate limiting (classic system design made real)',
  ],
});

const generateFullAnalysis = async (studentData) => {
  const prompt = `You are PlaceIQ's AI Career Intelligence Engine. Analyze this student's placement readiness data and return ONLY valid JSON — no markdown, no explanation, no backticks.

Return JSON with these exact keys:
- overallSummary (string, 3-4 sentences)
- strengths (array of 4 strings, be specific to the data)
- weaknesses (array of 4 strings, be honest)
- skillGaps (array of 4 strings)
- placementProbability (object: overall, maang, topStartups, product, service as numbers 0-100, plus reasoning string)
- roadmap (array of 4 objects: week number, focus string, tasks array, goals array)
- resumeSuggestions (array of 5 strings)
- interviewTips (array of 4 strings)
- recommendedRoles (array of 3 strings with match %)
- priorityActions (array of 4 objects: priority, action, reason, timeEstimate)
- topicsToFocus (array of 5 strings)
- projectIdeas (array of 3 strings)

Student data:
${JSON.stringify(studentData, null, 2)}`;

  const { content, tokensUsed, isMock } = await callGroq([
    { role: 'system', content: 'You are a placement readiness analyst. Respond ONLY with valid JSON. No markdown, no backticks, no preamble.' },
    { role: 'user', content: prompt },
  ], 3000);

  if (isMock) return { analysis: getMockAnalysis(studentData), tokensUsed: 0, isMock: true };

  const parsed = parseJSON(content);
  if (!parsed) throw new Error('Failed to parse AI response as JSON');

  return { analysis: parsed, tokensUsed, isMock: false };
};

module.exports = { generateFullAnalysis };
