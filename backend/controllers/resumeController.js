const Resume = require('../models/Resume');
const { scoreResume } = require('../services/scoringService');
const axios = require('axios');

const callGroq = async (messages, maxTokens = 1500) => {
  const apiKey = process.env.GROK_API_KEY;
  const apiUrl = process.env.GROK_API_URL || 'https://api.groq.com/openai/v1';
  if (!apiKey || apiKey === 'your_grok_api_key_here') return { content: null, isMock: true };
  const res = await axios.post(`${apiUrl}/chat/completions`, {
    model: 'llama-3.3-70b-versatile', messages, max_tokens: maxTokens, temperature: 0.3,
  }, { headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, timeout: 60000 });
  return { content: res.data.choices[0].message.content, isMock: false };
};

const parseJSON = (content) => {
  try { return JSON.parse(content.replace(/```json\n?/g,'').replace(/```\n?/g,'').trim()); }
  catch { const m = content.match(/\{[\s\S]*\}/); if (m) try { return JSON.parse(m[0]); } catch {} return null; }
};

const getMockAnalysis = () => ({
  sections: { contactInfo:true, summary:true, education:true, experience:false, projects:true, skills:true, achievements:false, certifications:false },
  atsScore: 62, keywordDensity: 55, impactStatements: 4, actionVerbs: 8, totalPages: 1,
  technicalKeywords: ['React','Node.js','MongoDB','JavaScript','Python','Git','REST API','HTML/CSS'],
  aiAnalysis: {
    strengths: ['Good technical skills section with relevant tools','Projects clearly described with tech stack','Clean and consistent formatting'],
    weaknesses: ['Missing quantified impact metrics','No work experience or internship section','Few strong action verbs used'],
    suggestions: [
      "Add measurable outcomes: 'Reduced load time by 40%' instead of 'Improved performance'",
      "Include work experience section — internships, freelance, and open source all count",
      "Use stronger action verbs: engineered, architected, optimized instead of worked on/helped",
      "Add Certifications section to improve ATS ranking",
    ],
    missingKeywords: ['Docker','CI/CD','System Design','Agile','TypeScript'],
  }
});

exports.analyzeResume = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No PDF file uploaded.' });

    let resumeText = '';
    try {
      const pdfParse = require('pdf-parse');
      const parsed = await pdfParse(req.file.buffer);
      resumeText = parsed.text || '';
    } catch (e) {
      resumeText = `[PDF: ${req.file.originalname}]`;
    }

    const prompt = `You are a professional resume analyzer. Analyze the following resume text and return ONLY valid JSON — no markdown, no explanation, no backticks.

Return JSON with EXACTLY these keys:
- sections: object with boolean values for: contactInfo, summary, education, experience, projects, skills, achievements, certifications (true if the section exists in the resume)
- atsScore: number 0-100 (ATS compatibility score based on keywords, formatting, action verbs)
- keywordDensity: number 0-100 (technical keyword density score)
- impactStatements: number (count of quantified impact statements like "increased X by Y%")
- actionVerbs: number (count of strong action verbs like built, engineered, designed, led, etc.)
- totalPages: number (estimated resume pages, usually 1-2)
- technicalKeywords: array of exactly 8 strings (top technical keywords/skills found in the resume)
- aiAnalysis: object with:
  - strengths: array of exactly 3 specific strength strings based on what you found
  - weaknesses: array of exactly 3 specific weakness strings
  - suggestions: array of exactly 4 actionable improvement strings
  - missingKeywords: array of exactly 5 important missing keywords for tech roles

Resume text to analyze:
${resumeText.slice(0, 4000)}`;

    const { content, isMock } = await callGroq([
      { role: 'system', content: 'You are a resume analyzer. Respond ONLY with valid JSON. No markdown, no backticks, no preamble.' },
      { role: 'user', content: prompt },
    ]);

    const analysis = (isMock || !content) ? getMockAnalysis() : (parseJSON(content) || getMockAnalysis());

    let resume = await Resume.findOne({ user: req.user._id });
    if (!resume) resume = new Resume({ user: req.user._id });

    if (analysis.sections) resume.sections = analysis.sections;
    resume.atsScore         = typeof analysis.atsScore === 'number' ? analysis.atsScore : 0;
    resume.keywordDensity   = typeof analysis.keywordDensity === 'number' ? analysis.keywordDensity : 0;
    resume.impactStatements = typeof analysis.impactStatements === 'number' ? analysis.impactStatements : 0;
    resume.actionVerbs      = typeof analysis.actionVerbs === 'number' ? analysis.actionVerbs : 0;
    resume.totalPages       = typeof analysis.totalPages === 'number' ? analysis.totalPages : 1;
    resume.technicalKeywords = Array.isArray(analysis.technicalKeywords) ? analysis.technicalKeywords : [];
    resume.aiAnalysis       = { ...(analysis.aiAnalysis || {}), analyzedAt: new Date() };

    await resume.save();
    const score = await scoreResume(req.user._id);
    resume.computedScore = score.score;
    await resume.save();

    res.json({ success: true, message: 'Resume analyzed!', data: { resume, score }, isMock });
  } catch (err) { next(err); }
};
