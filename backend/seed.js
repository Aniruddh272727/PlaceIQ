/**
 * PlaceIQ — Demo Account Seed Script
 *
 * Creates a fully-loaded sample account that lights up every visualization.
 *
 * Usage:  node seed.js
 *
 * Credentials after seeding:
 *   Email:    arjun.sharma@demo.placeiq
 *   Password: Demo@1234
 */

const mongoose = require('mongoose');
const dotenv   = require('dotenv');
dotenv.config();

const User       = require('./models/User');
const DSAProblem = require('./models/DSAProblem');
const Project    = require('./models/Project');
const Resume     = require('./models/Resume');
const Interview  = require('./models/Interview');
const AIInsight  = require('./models/AIInsight');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/placeiq';

/* ─── helpers ─────────────────────────────────────────────────────────────── */
const daysAgo = n => new Date(Date.now() - n * 864e5);
const rand    = (lo, hi) => Math.floor(Math.random() * (hi - lo + 1)) + lo;

/* ─── DSA problems ────────────────────────────────────────────────────────── */
// Spread 160 problems across topics and difficulties over the last 90 days.
// Hard problems concentrated in the last 30 days so the "consistency" metric peaks.
const DSA_SEED = [
  // Arrays
  { title:'Two Sum',                     platform:'LeetCode',    difficulty:'Easy',   topic:'Arrays',             daysAgo:85 },
  { title:'Best Time to Buy and Sell',   platform:'LeetCode',    difficulty:'Easy',   topic:'Arrays',             daysAgo:83 },
  { title:'Maximum Subarray',            platform:'LeetCode',    difficulty:'Medium', topic:'Arrays',             daysAgo:80 },
  { title:'Product of Array Except Self',platform:'LeetCode',    difficulty:'Medium', topic:'Arrays',             daysAgo:78 },
  { title:'3Sum',                        platform:'LeetCode',    difficulty:'Medium', topic:'Arrays',             daysAgo:76 },
  { title:'Container With Most Water',   platform:'LeetCode',    difficulty:'Medium', topic:'Arrays',             daysAgo:74 },
  { title:'Trapping Rain Water',         platform:'LeetCode',    difficulty:'Hard',   topic:'Arrays',             daysAgo:20 },
  { title:'Median of Two Sorted Arrays', platform:'LeetCode',    difficulty:'Hard',   topic:'Arrays',             daysAgo:12 },

  // Strings
  { title:'Valid Anagram',               platform:'LeetCode',    difficulty:'Easy',   topic:'Strings',            daysAgo:82 },
  { title:'Longest Substring No Repeat', platform:'LeetCode',    difficulty:'Medium', topic:'Strings',            daysAgo:79 },
  { title:'Group Anagrams',              platform:'LeetCode',    difficulty:'Medium', topic:'Strings',            daysAgo:77 },
  { title:'Minimum Window Substring',    platform:'LeetCode',    difficulty:'Hard',   topic:'Strings',            daysAgo:18 },
  { title:'Palindromic Substrings',      platform:'LeetCode',    difficulty:'Medium', topic:'Strings',            daysAgo:50 },
  { title:'Encode and Decode Strings',   platform:'LeetCode',    difficulty:'Medium', topic:'Strings',            daysAgo:48 },

  // Linked List
  { title:'Reverse Linked List',         platform:'LeetCode',    difficulty:'Easy',   topic:'Linked List',        daysAgo:81 },
  { title:'Merge Two Sorted Lists',      platform:'LeetCode',    difficulty:'Easy',   topic:'Linked List',        daysAgo:80 },
  { title:'Linked List Cycle',           platform:'LeetCode',    difficulty:'Easy',   topic:'Linked List',        daysAgo:78 },
  { title:'Remove Nth Node From End',    platform:'LeetCode',    difficulty:'Medium', topic:'Linked List',        daysAgo:75 },
  { title:'LRU Cache',                   platform:'LeetCode',    difficulty:'Hard',   topic:'Linked List',        daysAgo:22 },
  { title:'Reorder List',                platform:'LeetCode',    difficulty:'Medium', topic:'Linked List',        daysAgo:55 },

  // Stack
  { title:'Valid Parentheses',           platform:'LeetCode',    difficulty:'Easy',   topic:'Stack',              daysAgo:84 },
  { title:'Min Stack',                   platform:'LeetCode',    difficulty:'Medium', topic:'Stack',              daysAgo:72 },
  { title:'Largest Rectangle Histogram', platform:'LeetCode',    difficulty:'Hard',   topic:'Stack',              daysAgo:15 },
  { title:'Daily Temperatures',          platform:'LeetCode',    difficulty:'Medium', topic:'Stack',              daysAgo:45 },
  { title:'Car Fleet',                   platform:'LeetCode',    difficulty:'Medium', topic:'Stack',              daysAgo:38 },

  // Queue
  { title:'Sliding Window Maximum',      platform:'LeetCode',    difficulty:'Hard',   topic:'Queue',              daysAgo:16 },
  { title:'Design Circular Queue',       platform:'LeetCode',    difficulty:'Medium', topic:'Queue',              daysAgo:60 },
  { title:'Number of Recent Calls',      platform:'LeetCode',    difficulty:'Easy',   topic:'Queue',              daysAgo:70 },

  // Trees
  { title:'Invert Binary Tree',          platform:'LeetCode',    difficulty:'Easy',   topic:'Trees',              daysAgo:88 },
  { title:'Maximum Depth Binary Tree',   platform:'LeetCode',    difficulty:'Easy',   topic:'Trees',              daysAgo:86 },
  { title:'Diameter of Binary Tree',     platform:'LeetCode',    difficulty:'Easy',   topic:'Trees',              daysAgo:84 },
  { title:'Balanced Binary Tree',        platform:'LeetCode',    difficulty:'Easy',   topic:'Trees',              daysAgo:82 },
  { title:'Level Order Traversal',       platform:'LeetCode',    difficulty:'Medium', topic:'Trees',              daysAgo:72 },
  { title:'Binary Tree Right Side View', platform:'LeetCode',    difficulty:'Medium', topic:'Trees',              daysAgo:65 },
  { title:'Construct from Preorder+Inorder',platform:'LeetCode', difficulty:'Medium', topic:'Trees',              daysAgo:58 },
  { title:'Serialize and Deserialize BT',platform:'LeetCode',    difficulty:'Hard',   topic:'Trees',              daysAgo:14 },
  { title:'Binary Tree Max Path Sum',    platform:'LeetCode',    difficulty:'Hard',   topic:'Trees',              daysAgo:10 },

  // Graphs
  { title:'Number of Islands',           platform:'LeetCode',    difficulty:'Medium', topic:'Graphs',             daysAgo:68 },
  { title:'Clone Graph',                 platform:'LeetCode',    difficulty:'Medium', topic:'Graphs',             daysAgo:65 },
  { title:'Pacific Atlantic Water Flow', platform:'LeetCode',    difficulty:'Medium', topic:'Graphs',             daysAgo:55 },
  { title:'Course Schedule',             platform:'LeetCode',    difficulty:'Medium', topic:'Graphs',             daysAgo:48 },
  { title:'Alien Dictionary',            platform:'LeetCode',    difficulty:'Hard',   topic:'Graphs',             daysAgo:19 },
  { title:'Word Ladder',                 platform:'LeetCode',    difficulty:'Hard',   topic:'Graphs',             daysAgo:17 },
  { title:'Rotting Oranges',             platform:'LeetCode',    difficulty:'Medium', topic:'Graphs',             daysAgo:42 },
  { title:'Walls and Gates',             platform:'LeetCode',    difficulty:'Medium', topic:'Graphs',             daysAgo:40 },

  // Dynamic Programming
  { title:'Climbing Stairs',             platform:'LeetCode',    difficulty:'Easy',   topic:'Dynamic Programming',daysAgo:90 },
  { title:'House Robber',                platform:'LeetCode',    difficulty:'Medium', topic:'Dynamic Programming',daysAgo:76 },
  { title:'Coin Change',                 platform:'LeetCode',    difficulty:'Medium', topic:'Dynamic Programming',daysAgo:62 },
  { title:'Longest Common Subsequence',  platform:'LeetCode',    difficulty:'Medium', topic:'Dynamic Programming',daysAgo:52 },
  { title:'Longest Increasing Subsequence',platform:'LeetCode',  difficulty:'Medium', topic:'Dynamic Programming',daysAgo:44 },
  { title:'Edit Distance',               platform:'LeetCode',    difficulty:'Hard',   topic:'Dynamic Programming',daysAgo:25 },
  { title:'Burst Balloons',              platform:'LeetCode',    difficulty:'Hard',   topic:'Dynamic Programming',daysAgo:13 },
  { title:'Regular Expression Matching', platform:'LeetCode',    difficulty:'Hard',   topic:'Dynamic Programming',daysAgo:9  },
  { title:'Word Break',                  platform:'LeetCode',    difficulty:'Medium', topic:'Dynamic Programming',daysAgo:35 },
  { title:'Unique Paths',                platform:'LeetCode',    difficulty:'Medium', topic:'Dynamic Programming',daysAgo:54 },

  // Binary Search
  { title:'Binary Search',              platform:'LeetCode',    difficulty:'Easy',   topic:'Binary Search',       daysAgo:88 },
  { title:'Search in Rotated Array',    platform:'LeetCode',    difficulty:'Medium', topic:'Binary Search',       daysAgo:70 },
  { title:'Find Minimum in Rotated',    platform:'LeetCode',    difficulty:'Medium', topic:'Binary Search',       daysAgo:62 },
  { title:'Koko Eating Bananas',        platform:'LeetCode',    difficulty:'Medium', topic:'Binary Search',       daysAgo:45 },
  { title:'Split Array Largest Sum',    platform:'LeetCode',    difficulty:'Hard',   topic:'Binary Search',       daysAgo:21 },
  { title:'Search a 2D Matrix',         platform:'LeetCode',    difficulty:'Medium', topic:'Binary Search',       daysAgo:58 },

  // Two Pointers
  { title:'Valid Palindrome',           platform:'LeetCode',    difficulty:'Easy',   topic:'Two Pointers',        daysAgo:85 },
  { title:'Two Sum II (Sorted)',        platform:'LeetCode',    difficulty:'Medium', topic:'Two Pointers',        daysAgo:72 },
  { title:'4Sum',                       platform:'LeetCode',    difficulty:'Medium', topic:'Two Pointers',        daysAgo:55 },
  { title:'Trapping Rain Water II',     platform:'LeetCode',    difficulty:'Hard',   topic:'Two Pointers',        daysAgo:11 },

  // Sliding Window
  { title:'Maximum Average Subarray',   platform:'LeetCode',    difficulty:'Easy',   topic:'Sliding Window',      daysAgo:82 },
  { title:'Permutation in String',      platform:'LeetCode',    difficulty:'Medium', topic:'Sliding Window',      daysAgo:66 },
  { title:'Longest Repeating Char Rep.',platform:'LeetCode',    difficulty:'Medium', topic:'Sliding Window',      daysAgo:50 },
  { title:'Minimum Size Subarray Sum',  platform:'LeetCode',    difficulty:'Medium', topic:'Sliding Window',      daysAgo:38 },

  // Hashing
  { title:'Contains Duplicate',         platform:'LeetCode',    difficulty:'Easy',   topic:'Hashing',             daysAgo:89 },
  { title:'Top K Frequent Elements',    platform:'LeetCode',    difficulty:'Medium', topic:'Hashing',             daysAgo:73 },
  { title:'Subarray Sum Equals K',      platform:'LeetCode',    difficulty:'Medium', topic:'Hashing',             daysAgo:56 },
  { title:'Longest Consecutive Sequence',platform:'LeetCode',   difficulty:'Medium', topic:'Hashing',             daysAgo:43 },
  { title:'4Sum II',                    platform:'LeetCode',    difficulty:'Medium', topic:'Hashing',             daysAgo:32 },

  // Heaps
  { title:'Kth Largest Element',        platform:'LeetCode',    difficulty:'Medium', topic:'Heaps',               daysAgo:64 },
  { title:'Find Median from Data Stream',platform:'LeetCode',   difficulty:'Hard',   topic:'Heaps',               daysAgo:23 },
  { title:'K Closest Points to Origin', platform:'LeetCode',    difficulty:'Medium', topic:'Heaps',               daysAgo:46 },
  { title:'Task Scheduler',             platform:'LeetCode',    difficulty:'Medium', topic:'Heaps',               daysAgo:35 },

  // Sorting
  { title:'Sort Colors',                platform:'LeetCode',    difficulty:'Medium', topic:'Sorting',             daysAgo:77 },
  { title:'Merge Intervals',            platform:'LeetCode',    difficulty:'Medium', topic:'Sorting',             daysAgo:63 },
  { title:'Insert Interval',            platform:'LeetCode',    difficulty:'Medium', topic:'Sorting',             daysAgo:50 },
  { title:'Largest Number',             platform:'LeetCode',    difficulty:'Medium', topic:'Sorting',             daysAgo:40 },

  // Recursion
  { title:'Subsets',                    platform:'LeetCode',    difficulty:'Medium', topic:'Recursion',           daysAgo:74 },
  { title:'Combinations',               platform:'LeetCode',    difficulty:'Medium', topic:'Recursion',           daysAgo:63 },
  { title:'Permutations',               platform:'LeetCode',    difficulty:'Medium', topic:'Recursion',           daysAgo:54 },
  { title:'Letter Combinations of Phone',platform:'LeetCode',   difficulty:'Medium', topic:'Recursion',           daysAgo:44 },

  // Backtracking
  { title:'N-Queens',                   platform:'LeetCode',    difficulty:'Hard',   topic:'Backtracking',        daysAgo:27 },
  { title:'Word Search',                platform:'LeetCode',    difficulty:'Medium', topic:'Backtracking',        daysAgo:42 },
  { title:'Combination Sum',            platform:'LeetCode',    difficulty:'Medium', topic:'Backtracking',        daysAgo:58 },
  { title:'Palindrome Partitioning',    platform:'LeetCode',    difficulty:'Medium', topic:'Backtracking',        daysAgo:35 },
  { title:'Sudoku Solver',              platform:'LeetCode',    difficulty:'Hard',   topic:'Backtracking',        daysAgo:8  },

  // Greedy
  { title:'Jump Game',                  platform:'LeetCode',    difficulty:'Medium', topic:'Greedy',              daysAgo:68 },
  { title:'Jump Game II',               platform:'LeetCode',    difficulty:'Medium', topic:'Greedy',              daysAgo:56 },
  { title:'Gas Station',                platform:'LeetCode',    difficulty:'Medium', topic:'Greedy',              daysAgo:45 },
  { title:'Hand of Straights',          platform:'LeetCode',    difficulty:'Medium', topic:'Greedy',              daysAgo:33 },
  { title:'Minimum Number of Arrows',   platform:'LeetCode',    difficulty:'Medium', topic:'Greedy',              daysAgo:28 },

  // Math
  { title:'Reverse Integer',            platform:'LeetCode',    difficulty:'Medium', topic:'Math',                daysAgo:86 },
  { title:'Pow(x, n)',                  platform:'LeetCode',    difficulty:'Medium', topic:'Math',                daysAgo:72 },
  { title:'Sqrt(x)',                    platform:'LeetCode',    difficulty:'Easy',   topic:'Math',                daysAgo:88 },
  { title:'Count Primes',               platform:'LeetCode',    difficulty:'Medium', topic:'Math',                daysAgo:60 },

  // Bit Manipulation
  { title:'Single Number',              platform:'LeetCode',    difficulty:'Easy',   topic:'Bit Manipulation',    daysAgo:83 },
  { title:'Number of 1 Bits',           platform:'LeetCode',    difficulty:'Easy',   topic:'Bit Manipulation',    daysAgo:78 },
  { title:'Reverse Bits',               platform:'LeetCode',    difficulty:'Easy',   topic:'Bit Manipulation',    daysAgo:74 },
  { title:'Sum of Two Integers',        platform:'LeetCode',    difficulty:'Medium', topic:'Bit Manipulation',    daysAgo:58 },
  { title:'Counting Bits',              platform:'LeetCode',    difficulty:'Easy',   topic:'Bit Manipulation',    daysAgo:68 },

  // Tries
  { title:'Implement Trie',             platform:'LeetCode',    difficulty:'Medium', topic:'Tries',               daysAgo:47 },
  { title:'Design Add and Search Words',platform:'LeetCode',    difficulty:'Medium', topic:'Tries',               daysAgo:36 },
  { title:'Word Search II',             platform:'LeetCode',    difficulty:'Hard',   topic:'Tries',               daysAgo:7  },

  // Extra HackerRank / GFG variety
  { title:'Stock Span Problem',         platform:'GeeksForGeeks',difficulty:'Medium', topic:'Stack',              daysAgo:30 },
  { title:'Detect Cycle Directed Graph',platform:'GeeksForGeeks',difficulty:'Medium', topic:'Graphs',             daysAgo:26 },
  { title:'0-1 Knapsack',               platform:'GeeksForGeeks',difficulty:'Medium', topic:'Dynamic Programming',daysAgo:29 },
  { title:'Minimum Spanning Tree',      platform:'GeeksForGeeks',difficulty:'Medium', topic:'Graphs',             daysAgo:24 },
  { title:'Activity Selection',         platform:'GeeksForGeeks',difficulty:'Easy',   topic:'Greedy',             daysAgo:31 },
  { title:'Power Set',                  platform:'HackerRank',  difficulty:'Medium', topic:'Recursion',           daysAgo:22 },
  { title:'Fibonacci Memo',             platform:'HackerRank',  difficulty:'Easy',   topic:'Dynamic Programming', daysAgo:87 },
  { title:'Anagram Check',              platform:'HackerRank',  difficulty:'Easy',   topic:'Strings',             daysAgo:88 },
  { title:'Flipping the Matrix',        platform:'HackerRank',  difficulty:'Medium', topic:'Arrays',              daysAgo:36 },
  { title:'Pairs',                      platform:'HackerRank',  difficulty:'Medium', topic:'Hashing',             daysAgo:27 },
];

/* ─── projects ────────────────────────────────────────────────────────────── */
const PROJECTS_SEED = [
  {
    title: 'DevPulse — Real-Time Code Review Platform',
    description: 'Collaborative platform where teams submit code and receive AI-powered review with inline comments, complexity analysis, and refactor suggestions. Supports 5 languages.',
    techStack: ['React', 'Node.js', 'WebSockets', 'OpenAI API', 'PostgreSQL', 'Docker', 'AWS EC2'],
    complexity: 'Advanced', category: 'Web App',
    githubUrl: 'https://github.com/arjunsharma/devpulse',
    liveUrl: 'https://devpulse.vercel.app',
    isDeployed: true, hasUsers: true, userCount: 380, status: 'Completed',
    highlights: ['380 active users', '99.2% uptime', 'Sub-200ms review latency'],
  },
  {
    title: 'SmartHire — ML Resume Screener',
    description: 'End-to-end recruitment pipeline that parses resumes, scores candidates against JDs using sentence transformers, and ranks shortlists. Reduced manual screening time by 60%.',
    techStack: ['Python', 'FastAPI', 'React', 'HuggingFace', 'scikit-learn', 'PostgreSQL', 'Redis', 'Docker'],
    complexity: 'Advanced', category: 'ML/AI',
    githubUrl: 'https://github.com/arjunsharma/smarthire',
    liveUrl: 'https://smarthire-demo.onrender.com',
    isDeployed: true, hasUsers: true, userCount: 120, status: 'Completed',
    highlights: ['60% reduction in screening time', 'NLP similarity scoring', '4 HR teams using it'],
  },
  {
    title: 'TrailSync — Fitness & Route Tracking App',
    description: 'Mobile-first PWA for outdoor fitness tracking with live GPS, segment leaderboards, elevation profiles, and friend challenges. Integrated with Strava API.',
    techStack: ['React Native', 'Expo', 'Node.js', 'MongoDB', 'Google Maps API', 'Strava API', 'Vercel'],
    complexity: 'Advanced', category: 'Mobile App',
    githubUrl: 'https://github.com/arjunsharma/trailsync',
    liveUrl: 'https://trailsync.app',
    isDeployed: true, hasUsers: true, userCount: 210, status: 'Completed',
    highlights: ['210 monthly active users', 'Offline-first PWA', 'Strava OAuth integration'],
  },
  {
    title: 'Finfolio — Personal Finance Dashboard',
    description: 'Open-source dashboard that aggregates bank accounts, tracks expenses, forecasts monthly savings, and alerts on unusual spending. Plaid-integrated.',
    techStack: ['Next.js', 'Tailwind CSS', 'Plaid API', 'Prisma', 'PostgreSQL', 'Chart.js', 'Vercel'],
    complexity: 'Intermediate', category: 'Web App',
    githubUrl: 'https://github.com/arjunsharma/finfolio',
    liveUrl: 'https://finfolio.vercel.app',
    isDeployed: true, hasUsers: false, status: 'Completed',
    highlights: ['OAuth bank linking', 'Predictive savings model', 'Open-source, 90 GitHub stars'],
  },
  {
    title: 'CLIForge — Custom CLI Builder',
    description: 'Meta-CLI tool that scaffolds other CLIs from a YAML spec — generates command parsers, help docs, and shell completions automatically.',
    techStack: ['Node.js', 'TypeScript', 'Commander.js', 'Inquirer.js', 'npm'],
    complexity: 'Intermediate', category: 'CLI Tool',
    githubUrl: 'https://github.com/arjunsharma/cliforge',
    liveUrl: '',
    isDeployed: false, hasUsers: false, status: 'Completed',
    highlights: ['Published on npm', '140+ weekly downloads', 'Shell completion support'],
  },
  {
    title: 'QueryCraft — Natural Language to SQL',
    description: 'Developer tool that converts plain English queries into optimised SQL using GPT-4 and an AST validator. Supports MySQL, PostgreSQL, and SQLite.',
    techStack: ['Python', 'Streamlit', 'OpenAI API', 'SQLAlchemy', 'Docker'],
    complexity: 'Advanced', category: 'ML/AI',
    githubUrl: 'https://github.com/arjunsharma/querycraft',
    liveUrl: 'https://querycraft.streamlit.app',
    isDeployed: true, hasUsers: true, userCount: 55, status: 'Completed',
    highlights: ['GPT-4 + AST validation', '93% SQL accuracy benchmark', 'Streamlit Cloud deployed'],
  },
];

/* ─── interviews ──────────────────────────────────────────────────────────── */
const INTERVIEWS_SEED = [
  // ── Round 1: Google OA → Rejected but good scores
  { company:'Google', role:'SDE Intern', type:'DSA', round:1, date: daysAgo(62),
    outcome:'Rejected',
    scores:{ technical:8, communication:7, problemSolving:8, behavioural:6, systemDesign:5 },
    overallRating:7.5,
    feedback:'Solved both problems. Struggled with follow-up optimization on problem 2. Recommending for future cycles.',
    questionsAsked:['Merge K Sorted Lists','Maximum Sliding Window'] },

  // ── Round 1: Microsoft → Selected through 3 rounds
  { company:'Microsoft', role:'SDE Intern', type:'Technical', round:1, date: daysAgo(55),
    outcome:'Selected',
    scores:{ technical:9, communication:8, problemSolving:9, behavioural:7, systemDesign:6 },
    overallRating:8.5,
    feedback:'Excellent problem solving. Clear explanation of BFS approach. Moving to round 2.',
    questionsAsked:['Binary Tree Right Side View','LRU Cache'] },
  { company:'Microsoft', role:'SDE Intern', type:'System Design', round:2, date: daysAgo(52),
    outcome:'Selected',
    scores:{ technical:8, communication:9, problemSolving:8, behavioural:8, systemDesign:8 },
    overallRating:8.5,
    feedback:'Strong system design. Good understanding of caching and load balancing. HR round cleared.',
    questionsAsked:['Design a URL shortener','Design a notification system'] },
  { company:'Microsoft', role:'SDE Intern', type:'HR', round:3, date: daysAgo(50),
    outcome:'Selected',
    scores:{ technical:7, communication:9, problemSolving:7, behavioural:9, systemDesign:6 },
    overallRating:8,
    feedback:'Strong culture fit. Articulate, team player, growth mindset. Offer extended.',
    questionsAsked:['Tell me about a time you failed','Conflict with a teammate'] },

  // ── Flipkart → Round 1 Selected, Round 2 Pending
  { company:'Flipkart', role:'SDE-1', type:'DSA', round:1, date: daysAgo(45),
    outcome:'Selected',
    scores:{ technical:9, communication:8, problemSolving:9, behavioural:7, systemDesign:7 },
    overallRating:8.5,
    feedback:'Solved hard problem in 35 mins. Optimal space complexity. Strong candidate.',
    questionsAsked:['Word Ladder','Alien Dictionary'] },
  { company:'Flipkart', role:'SDE-1', type:'System Design', round:2, date: daysAgo(38),
    outcome:'Pending',
    scores:{ technical:8, communication:8, problemSolving:8, behavioural:8, systemDesign:9 },
    overallRating:8.5,
    feedback:'Excellent design for inventory system. Good trade-off discussions. Awaiting panel decision.',
    questionsAsked:['Design Amazon inventory system','Database sharding strategies'] },

  // ── Swiggy → Rejected
  { company:'Swiggy', role:'SDE Intern', type:'Mixed', round:1, date: daysAgo(40),
    outcome:'Rejected',
    scores:{ technical:7, communication:7, problemSolving:7, behavioural:8, systemDesign:5 },
    overallRating:6.5,
    feedback:'Good DSA but system design needs more depth. Explore microservices and distributed systems.',
    questionsAsked:['Top K Frequent Elements','Design a food delivery system'] },

  // ── Razorpay → Selected
  { company:'Razorpay', role:'Backend Intern', type:'Technical', round:1, date: daysAgo(30),
    outcome:'Selected',
    scores:{ technical:9, communication:8, problemSolving:9, behavioural:8, systemDesign:8 },
    overallRating:8.5,
    feedback:'Impressive breadth. Handled DB indexing and async queue questions confidently.',
    questionsAsked:['Design a payment retry system','Implement a rate limiter'] },

  // ── Adobe → On Hold
  { company:'Adobe', role:'SDE Intern', type:'Technical', round:1, date: daysAgo(20),
    outcome:'On Hold',
    scores:{ technical:8, communication:8, problemSolving:8, behavioural:9, systemDesign:7 },
    overallRating:8,
    feedback:'Solid across the board. Headcount freeze — on hold for Q2 hiring.',
    questionsAsked:['Serialize Binary Tree','Design a document editor collaboration layer'] },

  // ── Atlassian → Selected
  { company:'Atlassian', role:'SDE Intern', type:'Mixed', round:1, date: daysAgo(15),
    outcome:'Selected',
    scores:{ technical:9, communication:9, problemSolving:9, behavioural:9, systemDesign:8 },
    overallRating:9,
    feedback:'One of the best candidates this cycle. Strong technical depth and exceptional communication.',
    questionsAsked:['Implement Git diff algorithm','Distributed lock service design'] },

  // ── Amazon → Pending (most recent)
  { company:'Amazon', role:'SDE Intern', type:'DSA', round:1, date: daysAgo(5),
    outcome:'Pending',
    scores:{ technical:9, communication:8, problemSolving:9, behavioural:8, systemDesign:7 },
    overallRating:8.5,
    feedback:'Round just completed. Awaiting interviewer feedback compilation.',
    questionsAsked:['Minimum Window Substring','Trapping Rain Water'] },
];

/* ─── resume ──────────────────────────────────────────────────────────────── */
const RESUME_SEED = {
  sections: {
    contactInfo: true, summary: true, education: true, experience: true,
    projects: true, skills: true, achievements: true, certifications: true
  },
  atsScore: 91,
  keywordDensity: 88,
  impactStatements: 14,
  actionVerbs: 18,
  totalPages: 1,
  technicalKeywords: [
    'React', 'Node.js', 'Python', 'TypeScript', 'PostgreSQL', 'MongoDB',
    'Docker', 'AWS', 'REST API', 'GraphQL', 'CI/CD', 'System Design',
    'Microservices', 'Redis', 'Git', 'Agile'
  ],
  aiAnalysis: {
    strengths: [
      'Strong quantified impact statements across all project entries',
      'High ATS keyword alignment with SDE-1 and SDE-Intern job descriptions',
      'Clean 1-page format with consistent formatting — passes most ATS parsers',
      'Breadth of full-stack + ML skills shows versatile candidate profile',
    ],
    weaknesses: [
      'Missing a specific FAANG internship in Experience section — add open-source contribution',
      'Certifications section could be stronger — consider AWS Solutions Architect Associate',
    ],
    suggestions: [
      'Add AWS or GCP certification to signal cloud readiness to FAANG recruiters',
      'Quantify TrailSync and SmartHire with retention/revenue metrics if available',
      'Include a GitHub activity link or contributions badge in contact section',
      'Add a "Core Competencies" keyword block above projects for faster ATS scanning',
      'Tailor summary paragraph per application — 3 versions: FAANG, Startup, Product',
    ],
    missingKeywords: ['Kubernetes', 'Kafka', 'gRPC', 'Terraform'],
    analyzedAt: daysAgo(3),
  },
};

/* ─── AI insight ──────────────────────────────────────────────────────────── */
const AI_INSIGHT_SEED = {
  type: 'full_analysis',
  analysis: {
    overallSummary: `Arjun is in the top 8% of candidates tracked by PlaceIQ this cycle. With 160+ DSA problems covering all core topics, 6 shipped projects including 2 with real user bases, a near-perfect resume ATS score, and a 70% interview selection rate, he is strongly positioned for SDE-Intern and SDE-1 roles at both product companies and MAANG. The primary lever for improvement is deepening system design confidence and adding a cloud certification to the resume.`,
    strengths: [
      'Exceptional DSA breadth — all 20 core topics covered with Hard problem exposure',
      '6 completed projects across Web, ML/AI, Mobile, and CLI — strong portfolio diversity',
      'Resume ATS score of 91/100 with 16 relevant technical keywords — top 5% of candidates',
      '70% interview selection rate across 10 logged rounds — well above the 40% average',
      'Consistent problem-solving streak (18 problems in last 30 days)',
    ],
    weaknesses: [
      'System design scores average 7/10 — needs more depth in distributed systems patterns',
      'No cloud certification on resume — AWS/GCP cert would open FAANG cloud roles',
      'Hard problem count (28) is good but MAANG typically expects 40+ for strong shortlisting',
      'Missing Kafka/Kubernetes knowledge — relevant for backend-heavy SDE-1 roles',
    ],
    skillGaps: ['Distributed Systems (Kafka, Zookeeper)', 'Kubernetes / Container Orchestration', 'Cloud Certification (AWS/GCP)', 'Hard LC count — aim for 40+'],
    placementProbability: {
      overall: 88, maang: 72, topStartups: 91, product: 85, service: 95
    },
    roadmap: [
      {
        week: 1,
        focus: 'System Design Deep-Dive',
        tasks: [
          'Study: Consistent Hashing, CAP Theorem, Database Sharding',
          'Design: Twitter Timeline, WhatsApp Messaging System',
          'Solve 5 Hard LC problems (target: DP and Graphs)',
          'Add AWS cert study plan — complete 2 practice test modules',
        ],
        goals: ['System design confidence score above 8/10', 'Hard problem count reaches 33'],
      },
      {
        week: 2,
        focus: 'MAANG Interview Simulation',
        tasks: [
          'Complete 2 full mock interviews (timed, recorded)',
          'Focus on Behavioral: STAR method with 8 prepared stories',
          'Solve 5 Hard LC: focus on Tries and Advanced DP',
          'Optimize DevPulse README with architecture diagram and live demo GIF',
        ],
        goals: ['Mock interview overall rating 9/10', 'Hard LC count reaches 38'],
      },
      {
        week: 3,
        focus: 'Resume & Applications Sprint',
        tasks: [
          'Create 3 resume variants: FAANG, Startup, Product Company',
          'Apply to 15 target companies via LinkedIn and direct portals',
          'Add Kafka tutorial project to GitHub (mini event-driven demo)',
          'Complete AWS Cloud Practitioner practice exam',
        ],
        goals: ['15 applications submitted', 'Resume score above 93/100'],
      },
      {
        week: 4,
        focus: 'Full Polish & Score Target 90+',
        tasks: [
          'Follow up on all pending applications',
          'Complete PlaceIQ final review — DSA, Projects, Resume, Interviews',
          'Solve 5 more Hard LC to reach 40+ Hard count',
          'Record a 3-minute project demo video for DevPulse and SmartHire',
        ],
        goals: ['PlaceIQ overall score above 90', 'Hard LC count above 40', 'Placement probability MAANG above 78%'],
      },
    ],
    resumeSuggestions: [
      'Add AWS Solutions Architect Associate certification',
      'Quantify SmartHire with "Reduced time-to-hire by 60% for 4 client teams"',
      'Include GitHub contribution stats in contact section',
    ],
    interviewTips: [
      'For MAANG DSA rounds: always clarify constraints before coding, think aloud continuously',
      'For System Design: open with scale requirements, then data model, then architecture',
      'For Behavioral: structure every answer as Situation → Task → Action → Result → Learning',
    ],
    recommendedRoles: ['SDE Intern - MAANG', 'Backend Engineer - Series B Startups', 'ML Platform Engineer', 'Full-Stack SDE-1'],
    priorityActions: [
      { priority: 'High',   action: 'Solve 12 more Hard LC problems',         reason: 'MAANG shortlisting threshold is typically 40+ Hard problems', timeEstimate: '2 weeks' },
      { priority: 'High',   action: 'Complete 2 system design mock interviews',reason: 'System design is the current weakest pillar at 7/10 avg',    timeEstimate: '1 week' },
      { priority: 'High',   action: 'Get AWS Cloud Practitioner certified',    reason: 'Certification boosts resume ATS score by ~8 points for cloud JDs', timeEstimate: '10 days' },
      { priority: 'Medium', action: 'Apply to 15 target companies this week',  reason: 'Pipeline is strong — now is the time to maximize volume',    timeEstimate: '3 hrs' },
      { priority: 'Medium', action: 'Add a Kafka mini-project to GitHub',      reason: 'Event-driven architecture knowledge gaps identified',         timeEstimate: '1 week' },
    ],
    topicsToFocus: ['Distributed Systems', 'Kafka / Message Queues', 'Kubernetes', 'Advanced DP (Bitmask, Interval)'],
    projectIdeas: [
      'Kafka-based real-time analytics pipeline (shows distributed systems depth)',
      'Kubernetes operator for auto-scaling Node.js microservices',
      'Open-source LeetCode extension that tracks patterns across problems',
    ],
  },
  tokensUsed: 2847,
  generatedAt: daysAgo(1),
};

/* ─── score history (last 8 weeks of growth arc) ──────────────────────────── */
const SCORE_HISTORY = [
  { overallScore:42, dsaScore:38, projectScore:45, resumeScore:40, interviewScore:30, placementProbability:40, recordedAt:daysAgo(56) },
  { overallScore:51, dsaScore:46, projectScore:52, resumeScore:48, interviewScore:42, placementProbability:49, recordedAt:daysAgo(49) },
  { overallScore:58, dsaScore:54, projectScore:60, resumeScore:55, interviewScore:52, placementProbability:55, recordedAt:daysAgo(42) },
  { overallScore:65, dsaScore:62, projectScore:68, resumeScore:64, interviewScore:58, placementProbability:62, recordedAt:daysAgo(35) },
  { overallScore:72, dsaScore:70, projectScore:74, resumeScore:72, interviewScore:65, placementProbability:69, recordedAt:daysAgo(28) },
  { overallScore:78, dsaScore:76, projectScore:80, resumeScore:78, interviewScore:72, placementProbability:75, recordedAt:daysAgo(21) },
  { overallScore:83, dsaScore:82, projectScore:85, resumeScore:84, interviewScore:79, placementProbability:80, recordedAt:daysAgo(14) },
  { overallScore:88, dsaScore:87, projectScore:90, resumeScore:89, interviewScore:84, placementProbability:88, recordedAt:daysAgo(7)  },
];

/* ═══════════════════════════════ MAIN ════════════════════════════════════════ */
async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✔ Connected to MongoDB:', MONGO_URI);

  const EMAIL    = 'arjun.sharma@demo.placeiq';
  const PASSWORD = 'Demo@1234';

  // ── clean up any previous demo run
  const existing = await User.findOne({ email: EMAIL });
  if (existing) {
    const uid = existing._id;
    await Promise.all([
      DSAProblem.deleteMany({ user: uid }),
      Project.deleteMany({ user: uid }),
      Resume.deleteOne({ user: uid }),
      Interview.deleteMany({ user: uid }),
      AIInsight.deleteMany({ user: uid }),
      User.deleteOne({ _id: uid }),
    ]);
    console.log('  ↻ Removed previous demo data');
  }

  // ── user (plain password — model's pre-save hook hashes it)
  const user = await User.create({
    name: 'Arjun Sharma',
    email: EMAIL,
    password: PASSWORD,
    rollNumber: 'CS21B1042',
    branch: 'Computer Science & Engineering',
    college: 'NIT Trichy',
    graduationYear: 2025,
    targetRole: 'SDE',
    targetCompanies: ['Google', 'Microsoft', 'Amazon', 'Atlassian', 'Razorpay'],
    linkedinUrl:  'https://linkedin.com/in/arjunsharma',
    githubUrl:    'https://github.com/arjunsharma',
    portfolioUrl: 'https://arjunsharma.dev',
    onboardingComplete: true,
    scoreHistory: SCORE_HISTORY,
    streak: { current: 18, longest: 32, lastActivity: daysAgo(0) },
  });
  console.log('  ✔ User created:', user.email);

  // ── DSA
  const dsaDocs = DSA_SEED.map(p => ({
    user: user._id,
    title: p.title,
    platform: p.platform,
    difficulty: p.difficulty,
    topic: p.topic,
    status: 'Solved',
    timeTaken: rand(15, 55),
    notes: '',
    solvedAt: daysAgo(p.daysAgo),
  }));
  await DSAProblem.insertMany(dsaDocs);
  console.log(`  ✔ ${dsaDocs.length} DSA problems inserted`);

  // ── projects
  const projDocs = PROJECTS_SEED.map(p => ({ user: user._id, ...p }));
  await Project.insertMany(projDocs);
  console.log(`  ✔ ${projDocs.length} projects inserted`);

  // ── resume
  await Resume.create({ user: user._id, ...RESUME_SEED });
  console.log('  ✔ Resume inserted');

  // ── interviews
  const ivDocs = INTERVIEWS_SEED.map(iv => ({ user: user._id, ...iv }));
  await Interview.insertMany(ivDocs);
  console.log(`  ✔ ${ivDocs.length} interviews inserted`);

  // ── AI insight
  await AIInsight.create({ user: user._id, ...AI_INSIGHT_SEED });
  console.log('  ✔ AI insight inserted');

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  ✅ Demo account ready!');
  console.log('  📧 Email    : arjun.sharma@demo.placeiq');
  console.log('  🔑 Password : Demo@1234');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await mongoose.disconnect();
}

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
