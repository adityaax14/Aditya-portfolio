export interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  position: [number, number, number];
  color: string;
  detail: string;
}

export interface ArchEdge {
  from: string;
  to: string;
  label?: string;
}

export interface SimulationStep {
  node: string;
  log: string;
  requiresApproval?: boolean;
}

export interface ProjectItem {
  id: 'breakmyapi' | 'prepai' | 'playlisthub' | 'cabshare' | 'lostfound' | 'orderofchaos';
  title: string;
  tagline: string;
  badge: string;
  domain: 'ai' | 'saas' | 'campus' | 'upcoming';
  problem: string;
  impact: string;
  accent: string;
  image?: string;
  comingSoon?: boolean;
  metrics: string[];
  stack: string[];
  highlights: string[];
  links: {
    github?: string;
    live?: string;
  };
  simulation: SimulationStep[];
  architecture: {
    summary: string;
    nodes: ArchNode[];
    edges: ArchEdge[];
  };
}

export const JOURNEY_MILESTONES = [
  {
    year: '2024',
    title: 'The Algorithmic Spark',
    detail:
      'Cleared JEE Main (98.54%ile) & JEE Adv (AIR 20,500), joined MIT Manipal CSE (8.42 CGPA) & solved 500+ LeetCode problems.',
    targetStage: 2,
  },
  {
    year: '2025',
    title: 'Campus Scale & Wins',
    detail:
      'Won TechTatva CP, ranked Top 50 in SIH 2025, and shipped CabShare (800+ rides), PlaylistHub & Lost & Found (6,000+ visits).',
    targetStage: 1,
  },
  {
    year: '2026',
    title: 'Production SaaS & AI Agents',
    detail:
      'Launched PrepAI (100+ users, -60% latency via BullMQ), built BreakMyAPI (7-node LangGraph + RAG), and led IECSE PROMETHEUS’26.',
    targetStage: 1,
  },
  {
    year: 'NOW',
    title: 'Internships & Next Chapter',
    detail:
      'Full-stack & WordPress intern at InAmigos & SGJSS; ready to build high-impact AI & backend systems on your engineering team.',
    targetStage: 3,
  },
];

export const PROFILE = {
  name: 'Aditya',
  role: 'AI Systems & Full-Stack Engineer',
  headline:
    'Engineering autonomous AI workflows, low-latency backends, and real-time web systems.',
  location: 'Manipal, India',
  phone: '+91-7488196506',
  email: 'combatisop@gmail.com',
  github: 'https://github.com/adityaax14',
  linkedin: 'https://www.linkedin.com/in/aditya-4b3147380/',
  leetcode: 'https://leetcode.com/u/adityaax14/',
  codechef: 'https://www.codechef.com/users/adityaax14',
  prepaiUrl: 'https://prepai.space',
  playlistHubUrl: 'https://playlist-maker-frontend-new.vercel.app/',
  resumePath: '/Aditya_Resume.pdf',
  education: {
    institution: 'Manipal Institute of Technology',
    degree: 'B.Tech. in Computer Science Engineering',
    period: '2024 – 2028',
    cgpa: '8.42',
    highlights: [
      'JEE Main: 98.54 percentile',
      'JEE Advanced AIR: 20,500',
      'CBSE XII: 91.6% | CBSE X: 96%',
    ],
  },
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'breakmyapi',
    title: 'BreakMyAPI',
    tagline: 'Autonomous AI API Security Scanner',
    badge: 'LangGraph + Hybrid RAG',
    domain: 'ai',
    problem: 'Manual API pentesting misses OWASP flaws & risks destructive mutations.',
    impact: '7-node stateful LangGraph with Human-in-the-Loop gate & 19 pytest suites.',
    accent: '#ff1e38',
    image: '/projects/breakmyapi.png',
    metrics: ['7-Node LangGraph', '6-Service Docker', '19 Pytest Suites'],
    stack: ['Python', 'FastAPI', 'LangGraph', 'PostgreSQL', 'pgvector', 'Redis', 'Docker', 'React', 'TypeScript'],
    highlights: [
      'Built a seven-node LangGraph workflow with PostgreSQL checkpoints to resume interrupted scans, requiring human approval before any mutating API check.',
      'Built hybrid retrieval over OWASP API Security guidance combining BGE embeddings in pgvector with PostgreSQL full-text search via Reciprocal Rank Fusion + retrieval/answer evals.',
      'Executed scan jobs in Redis-backed workers behind FastAPI with Server-Sent Events (SSE) progress streaming, cancellation, and 6-service Docker Compose packaging.',
      'Verified target ownership, pinned DNS resolution against SSRF, and combined deterministic + LLM checks for six API security remediation categories.',
    ],
    links: {
      github: 'https://github.com/adityaax14/breakmyapi',
    },
    simulation: [
      { node: 'FastAPI + SSRF Guard', log: 'Verified target domain TXT token & pinned DNS resolution (SSRF blocked).' },
      { node: 'Redis Worker Queue', log: 'Dispatched scan job to Docker Compose worker; SSE progress stream open.' },
      { node: 'LangGraph Checkpointer', log: 'Nodes 1–3 complete; PostgreSQL checkpoint persisted for endpoint discovery.' },
      { node: 'Human Approval Gate', log: 'PAUSE: Mutating check (BOLA/PATCH probe) awaits operator sign-off.', requiresApproval: true },
      { node: 'Hybrid OWASP RAG', log: 'Fused pgvector BGE search + Postgres FTS via Reciprocal Rank Fusion (RRF).' },
      { node: 'Remediation Report', log: 'Generated framework-specific fixes across 6 OWASP API security checks.' },
    ],
    architecture: {
      summary: 'Stateful 7-node security pipeline with PostgreSQL checkpoints, human approval gate, and hybrid OWASP RAG.',
      nodes: [
        { id: 'api', label: 'FastAPI + SSE', sublabel: 'Auth & DNS Pinning', position: [-3, 0.8, 0], color: '#ff1e38', detail: 'Verifies target ownership, pins DNS resolution against SSRF, and streams live telemetry over SSE.' },
        { id: 'redis', label: 'Redis Workers', sublabel: 'Async Job Queue', position: [-1.4, -0.7, 0.5], color: '#fb7185', detail: 'Dispatches cancellable scan jobs across a 6-service Docker Compose deployment.' },
        { id: 'langgraph', label: '7-Node LangGraph', sublabel: 'PG Checkpoints', position: [0, 0.8, 0], color: '#ff4d6d', detail: 'Orchestrates discovery and execution with PostgreSQL checkpoint persistence.' },
        { id: 'hitl', label: 'Human Approval', sublabel: 'Safety Interrupt Gate', position: [0, -0.9, -0.5], color: '#f59e0b', detail: 'Pauses graph execution prior to any state-changing probe until operator approval.' },
        { id: 'rag', label: 'Hybrid OWASP RAG', sublabel: 'pgvector + FTS (RRF)', position: [1.6, 0.7, -0.4], color: '#ff1e38', detail: 'Fuses BGE embeddings in pgvector with PostgreSQL FTS via Reciprocal Rank Fusion.' },
        { id: 'report', label: 'Remediation Report', sublabel: '6 Security Checks', position: [3, -0.2, 0.2], color: '#fb7185', detail: 'Produces framework-specific remediation guidance across six API security checks.' },
      ],
      edges: [
        { from: 'api', to: 'redis' },
        { from: 'redis', to: 'langgraph' },
        { from: 'langgraph', to: 'hitl' },
        { from: 'langgraph', to: 'rag' },
        { from: 'hitl', to: 'report' },
        { from: 'rag', to: 'report' },
      ],
    },
  },
  {
    id: 'prepai',
    title: 'PrepAI',
    tagline: 'AI Mock Interview SaaS',
    badge: 'Live · 100+ Users',
    domain: 'saas',
    problem: 'Generic mock interviews ignore your actual projects and lag on PDF parsing.',
    impact: '100+ users, ~60% faster APIs via BullMQ + Redis, plus WebRTC P2P rooms.',
    accent: '#ff4d6d',
    image: '/projects/prepai.jpg',
    metrics: ['100+ Registered Users', '~60% Lower Latency', 'WebRTC + SSE'],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Redis', 'BullMQ', 'WebRTC', 'Socket.IO', 'Railway', 'Vercel'],
    highlights: [
      'Built and deployed an AI mock interview SaaS generating resume-aware technical interviews for internship and placement preparation (100+ registered users).',
      'Designed an LLM resume parsing pipeline using pdf-parse and structured extraction to personalize questions from projects and skills.',
      'Engineered async workflows with BullMQ and Redis queues for resume parsing and report generation, cutting API latency by nearly 60%.',
      'Implemented SSE for real-time AI streaming, WebRTC + Socket.IO for peer-to-peer rooms, HttpOnly JWT auth, rate limiting, and payments.',
    ],
    links: {
      live: 'https://prepai.space',
      github: 'https://github.com/adityaax14',
    },
    simulation: [
      { node: 'Express Auth Gate', log: 'Validated HttpOnly JWT cookie & Redis per-user rate limit (14ms).' },
      { node: 'BullMQ + Redis Queue', log: 'Offloaded pdf-parse + schema extraction to async worker (-60% API latency).' },
      { node: 'LLM Question Engine', log: 'Generated 8 tailored technical prompts from extracted project & stack context.' },
      { node: 'SSE + WebRTC Stream', log: 'Streaming live AI interviewer tokens over SSE + Socket.IO peer room synced.' },
    ],
    architecture: {
      summary: 'Low-latency mock interview SaaS combining BullMQ async queues, SSE AI streaming, and P2P WebRTC.',
      nodes: [
        { id: 'client', label: 'React SPA', sublabel: 'Vercel Edge UI', position: [-3, 0.6, 0.2], color: '#ff1e38', detail: 'Interactive interview studio consuming SSE token streams and WebRTC media channels.' },
        { id: 'gateway', label: 'Express Gateway', sublabel: 'JWT + Rate Limit', position: [-1.2, -0.6, 0.5], color: '#fb7185', detail: 'Handles HttpOnly JWT auth, Redis session caching, per-user rate limiting, and payments.' },
        { id: 'bullmq', label: 'BullMQ + Redis', sublabel: '~60% Latency Drop', position: [0.1, 0.8, -0.2], color: '#ff4d6d', detail: 'Offloads PDF resume parsing and evaluation report generation to async Redis queues.' },
        { id: 'rtc', label: 'WebRTC + Socket.IO', sublabel: 'P2P Interview Rooms', position: [1.5, -0.7, -0.4], color: '#f59e0b', detail: 'Powers real-time signaling and collaborative peer-to-peer mock interview sessions.' },
        { id: 'mongo', label: 'MongoDB + SSE', sublabel: 'Live AI Stream', position: [3, 0.1, 0.2], color: '#ff1e38', detail: 'Persists interview transcripts and streams real-time LLM interviewer responses.' },
      ],
      edges: [
        { from: 'client', to: 'gateway' },
        { from: 'gateway', to: 'bullmq' },
        { from: 'gateway', to: 'rtc' },
        { from: 'bullmq', to: 'mongo' },
        { from: 'rtc', to: 'mongo' },
      ],
    },
  },
  {
    id: 'cabshare',
    title: 'CabShare',
    tagline: 'Campus Ride Sharing Platform',
    badge: '100+ Users · 800+ Rides',
    domain: 'campus',
    problem: 'Students struggled to find verified co-passengers for costly airport cab runs.',
    impact: '800+ campus ride registrations & 100+ active users with atomic seat validation.',
    accent: '#ff1e38',
    image: '/projects/cabshare.png',
    metrics: ['100+ Active Users', '800+ Ride Registrations', 'MERN Stack'],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'WhatsApp Workflow'],
    highlights: [
      'Built a full-stack MERN ride pooling platform for MIT Manipal students to share cab rides and split costs with real-time seat availability tracking.',
      'Designed RESTful APIs for ride creation, seat booking, filtering by destination/date/seats, and WhatsApp-based passenger-to-driver coordination.',
      'Managed MongoDB schemas for rides, bookings, and users with server-side validation and seat constraint enforcement.',
      'Onboarded 100+ active users with 800+ ride registrations across the MIT Manipal campus.',
    ],
    links: {
      github: 'https://github.com/adityaax14',
    },
    simulation: [
      { node: 'Ride Search Filter', log: 'Queried Mangalore Airport rides matching 2026-12-10 with >= 2 seats free.' },
      { node: 'Atomic Seat Lock', log: 'Verified seat capacity constraint server-side; reserved 2 of 4 seats.' },
      { node: 'WhatsApp Co-op Link', log: 'Dispatched passenger-to-driver coordination deep link (800+ rides logged).' },
    ],
    architecture: {
      summary: 'MERN campus ride-pooling engine with seat constraint enforcement and instant WhatsApp coordination.',
      nodes: [
        { id: 'ui', label: 'React Client', sublabel: 'Filter & Booking UI', position: [-2.6, 0.5, 0.2], color: '#ff1e38', detail: 'Search rides by destination, date, and remaining seats with instant booking status.' },
        { id: 'api', label: 'Express REST API', sublabel: 'Seat Validation', position: [0, 0.8, -0.3], color: '#ff4d6d', detail: 'Enforces atomic seat constraints and handles ride creation, booking, and cancellation.' },
        { id: 'db', label: 'MongoDB', sublabel: '800+ Rides Logged', position: [2.6, -0.2, 0.2], color: '#fb7185', detail: 'Stores normalized ride, booking, and user schemas with server-side validation.' },
      ],
      edges: [
        { from: 'ui', to: 'api' },
        { from: 'api', to: 'db' },
      ],
    },
  },
  {
    id: 'playlisthub',
    title: 'PlaylistHub',
    tagline: 'YouTube Learning Tracker',
    badge: 'Live · 3,000+ Visits',
    domain: 'campus',
    problem: 'Long YouTube engineering playlists lack resume state, notes, and completion metrics.',
    impact: '3,000+ site visits & 100+ active learners tracking structured study goals.',
    accent: '#fb7185',
    image: '/projects/playlisthub.jpg',
    metrics: ['100+ Active Users', '3,000+ Site Visits', 'Analytics Dashboard'],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'JWT Auth', 'YouTube Parsing'],
    highlights: [
      'Built a full-stack MERN YouTube playlist learning tracker with progress tracking, resume playback, per-video notes, and an analytics dashboard.',
      'Implemented playlist import via YouTube playlist parsing with video extraction, completion percentage tracking, and persistent study goals.',
      'Scaled to 100+ active users and 3,000+ site visits with JWT authentication and RESTful API architecture.',
    ],
    links: {
      live: 'https://playlist-maker-frontend-new.vercel.app/',
      github: 'https://github.com/adityaax14',
    },
    simulation: [
      { node: 'YouTube Playlist Parser', log: 'Extracted 42 curriculum videos & durations from imported playlist URL.' },
      { node: 'Playback & Notes Sync', log: 'Saved timestamp 18:42 + markdown snippet to MongoDB for Video #14.' },
      { node: 'Goal Analytics', log: 'Updated completion velocity chart (33% -> 36%, on pace for target date).' },
    ],
    architecture: {
      summary: 'Structured MERN learning workspace turning YouTube playlists into trackable study goals.',
      nodes: [
        { id: 'ui', label: 'React Dashboard', sublabel: 'Notes + Analytics', position: [-2.5, 0.5, 0.2], color: '#ff1e38', detail: 'Syncs playback resume timestamps, markdown notes, and goal completion charts.' },
        { id: 'api', label: 'Node + Express', sublabel: 'Playlist Parser + JWT', position: [0, 0.8, -0.3], color: '#fb7185', detail: 'Extracts playlist sequences and secures user study states with JWT.' },
        { id: 'db', label: 'MongoDB', sublabel: '3,000+ Visits', position: [2.5, -0.2, 0.2], color: '#ff4d6d', detail: 'Persists study targets, completion checkpoints, and per-video notes.' },
      ],
      edges: [
        { from: 'ui', to: 'api' },
        { from: 'api', to: 'db' },
      ],
    },
  },
  {
    id: 'lostfound',
    title: 'Campus Lost & Found',
    tagline: 'MIT Manipal Lost & Found Platform',
    badge: '100+ Users · 3,000+ Visits',
    domain: 'campus',
    problem: 'Lost campus items were buried across fragmented WhatsApp broadcast groups.',
    impact: '3,000+ visits & 100+ active students using automated Supabase recovery flows.',
    accent: '#ff4d6d',
    metrics: ['100+ Active Users', '3,000+ Site Visits', 'Supabase + Express'],
    stack: ['React', 'Express', 'Supabase', 'PostgreSQL', 'Supabase Storage', 'REST APIs'],
    highlights: [
      'Built a full-stack campus lost & found platform using React, Express, and Supabase enabling real-time item reporting, browsing, and WhatsApp finder-to-owner resolution.',
      'Designed modular REST APIs using controller-service architecture for item CRUD, filtering, expiration logic, and automatic status lifecycle management.',
      'Implemented image upload pipeline via Supabase Storage with PostgreSQL metadata, lazy loading, skeleton states, and optimistic UI updates.',
    ],
    links: {
      github: 'https://github.com/adityaax14',
    },
    simulation: [
      { node: 'Supabase Storage', log: 'Uploaded compressed item photo & generated public CDN URL.' },
      { node: 'Controller-Service API', log: 'Indexed PostgreSQL metadata with 30-day expiration lifecycle rule.' },
      { node: 'Optimistic Feed UI', log: 'Broadcasted new campus item card with 1-tap WhatsApp finder handoff.' },
    ],
    architecture: {
      summary: 'Modular controller-service campus recovery platform backed by Supabase Storage and PostgreSQL.',
      nodes: [
        { id: 'ui', label: 'React Mobile UI', sublabel: 'Optimistic + Lazy', position: [-2.5, 0.5, 0.2], color: '#ff1e38', detail: 'Dynamic filtering by type, category, and status with skeleton loading states.' },
        { id: 'api', label: 'Express Services', sublabel: 'Lifecycle Engine', position: [0, 0.8, -0.3], color: '#ff4d6d', detail: 'Controller-service REST layer managing expiration and resolution status.' },
        { id: 'supa', label: 'Supabase + PG', sublabel: 'Storage + Metadata', position: [2.5, -0.2, 0.2], color: '#fb7185', detail: 'Stores uploaded item media in Supabase Storage with indexed PostgreSQL metadata.' },
      ],
      edges: [
        { from: 'ui', to: 'api' },
        { from: 'api', to: 'supa' },
      ],
    },
  },
  {
    id: 'orderofchaos',
    title: 'Order of Chaos',
    tagline: 'Flagship Build — Details Incoming',
    badge: 'In Progress · Upcoming',
    domain: 'upcoming',
    problem: 'Next-generation flagship system currently under active engineering.',
    impact: 'Architecture brief & live deployment metrics unlocking soon.',
    accent: '#ff1e38',
    comingSoon: true,
    metrics: ['Flagship Project', 'Architecture Brief Pending', 'Interactive Slot Ready'],
    stack: ['Architecture Pending', '3D / Systems Showcase'],
    highlights: [
      'Dedicated showcase slot reserved for Order of Chaos — share the project brief, tech stack, and links whenever ready and it will slot right into this 3D showcase.',
    ],
    links: {},
    simulation: [
      { node: 'Order of Chaos Core', log: 'Showcase slot initialized — awaiting final architecture telemetry.' },
    ],
    architecture: {
      summary: 'Reserved flagship showcase — awaiting detailed technical brief and architecture breakdown.',
      nodes: [
        { id: 'chaos', label: 'Order of Chaos', sublabel: 'Core Engine', position: [0, 0.3, 0], color: '#ff1e38', detail: 'Slot ready for your full Order of Chaos system breakdown, metrics, and live links.' },
      ],
      edges: [],
    },
  },
];

export const SKILL_CATEGORIES: Record<string, { color: string; items: string[] }> = {
  Languages: {
    color: '#ff1e38',
    items: ['Python', 'TypeScript', 'JavaScript', 'C++', 'Java', 'C', 'SQL', 'PHP'],
  },
  'AI & Core CS': {
    color: '#ff4d6d',
    items: [
      'LangGraph',
      'LangChain',
      'RAG',
      'pgvector',
      'Hybrid Search',
      'DSA',
      'OOP',
      'OS',
      'DBMS',
      'Networks',
      'Concurrency',
    ],
  },
  'Web & Backend': {
    color: '#fb7185',
    items: [
      'React',
      'Next.js',
      'FastAPI',
      'Node.js',
      'Express.js',
      'PostgreSQL',
      'Supabase',
      'MongoDB',
      'Redis',
      'BullMQ',
      'WebRTC',
      'Socket.IO',
      'WordPress',
    ],
  },
  'Tools & Infra': {
    color: '#fda4af',
    items: ['Docker Compose', 'Git', 'pytest', 'Postman', 'NumPy', 'Pandas', 'Railway', 'Vercel', 'Render'],
  },
};

export const EXPERIENCE_AND_LEADERSHIP = [
  {
    role: 'Web Development Intern',
    org: 'InAmigos Foundation (IAF) · Remote',
    period: 'May – Jun 2026',
    points: [
      'Developing a full-stack web application using React, Node.js, and MongoDB with RESTful APIs for user management and data workflows.',
      'Audited production React pages for accessibility, inconsistent layouts, and responsive usability.',
    ],
  },
  {
    role: 'Web Developer Intern',
    org: 'Shree Guru Jambheshwar Sewa Sansthan · Remote',
    period: 'May – Jun 2026',
    points: [
      'Built the official NGO website from scratch using PHP and WordPress with custom theme development and plugin integration.',
      'Implemented dynamic CMS, contact & donation workflows, SEO optimization, and mobile-first responsiveness.',
    ],
  },
  {
    role: 'Web Dev Head & Management Committee',
    org: 'IECSE, MIT Manipal · MIST Member',
    period: 'Leadership',
    points: [
      'Core organizer for PROMETHEUS’26 (hackathons, coding contests, workshops for 500+ participants) and real-time coding/typing duels for 100 participants.',
      'Hosted competitive programming contest at TechTatva; member of Manipal Information Security Team (MIST).',
    ],
  },
];

export const ACHIEVEMENTS = [
  {
    title: '500+ LeetCode Problems',
    subtitle: 'Peak Rating: 1577',
    detail: 'Consistent algorithmic problem solving across graphs, DP, trees, and optimization.',
    url: 'https://leetcode.com/u/adityaax14/',
  },
  {
    title: 'CodeChef 1530 · Div 3',
    subtitle: 'HackerRank 5★ (C)',
    detail: 'Competitive programming proficiency across timed contests and systems problems.',
    url: 'https://www.codechef.com/users/adityaax14',
  },
  {
    title: 'TechTatva CP Winner',
    subtitle: 'SIH 2025 Top 50',
    detail: 'Won competitive programming contest at TechTatva; top 50 teams in SIH 2025 college round.',
  },
  {
    title: 'JEE Main 98.54 %ile',
    subtitle: 'JEE Adv AIR 20,500',
    detail: 'B.Tech CSE at MIT Manipal (8.42 CGPA); CBSE X 96%, XII 91.6%.',
  },
];
