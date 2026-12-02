/**
 * Everything about Jayalaxmi, in one place.
 *
 * SOURCE RULES
 * - Facts come only from her resume (Jayalaxmi_Nathi_AI_Engineer_Verified_Resume.pdf),
 *   her messages, or her public GitHub.
 * - `null` means "not supplied yet". The UI shows a labelled placeholder.
 * - Her phone number is intentionally NOT stored here (her decision: nowhere public).
 *
 * This file is the seed content. The admin dashboard (next step) will store
 * edits in Supabase and fall back to these values.
 */
import type { ProfileContent, Project, SkillGroup } from "@/lib/types";
export type { Project };

export const PROFILE: ProfileContent = {
  name: "Jayalaxmi Nathi",
  location: "Hyderabad, India",
  email: "jayalaxmireddyn@gmail.com",
  links: {
    github: "https://github.com/JayalaxmiRN",
    linkedin: "https://www.linkedin.com/in/jayalaxmireddyn/",
    instagram: null,
    other: [],
  },
  githubUser: "JayalaxmiRN",
  featuredRepos: ["ScamShield-AI", "nopilot", "your-daily-navigator"],
  photo: null,

  headline: "Computer Science Engineering undergraduate building AI applications, LLM pipelines and full-stack web systems.",

  /** Verbatim from the resume. */
  summary:
    "Computer Science Engineering undergraduate (Expected May 2028) with hands-on experience building, evaluating, and deploying production-grade AI applications, LLM reasoning pipelines, and full-stack web systems. Proficient in Python (OOP, Async programming), LangChain, FastAPI, Retrieval-Augmented Generation (RAG), LLM Prompt Engineering, and REST API Design. Demonstrated ability in architecting modular inference pipelines, enforcing structured JSON constraints to minimize model hallucinations, and deploying cloud AI services with production monitoring and privacy-first local analytics architecture.",

  /** About-me fields she hasn't written yet. */
  about: { intro: null, interests: null, aspirations: null, creativeSide: null, philosophy: null },

  education: [
    {
      school: "MNR College of Engineering and Technology",
      place: "Sangareddy, Telangana, India",
      degree: "Bachelor of Technology (B.Tech) in Computer Science Engineering",
      when: "Expected May 2028",
      coursework: [
        "Object-Oriented Design",
        "Data Structures & Algorithms",
        "Database Management Systems (SQL)",
        "Operating Systems",
        "Software Engineering",
        "REST API Design",
      ],
      details: null,
    },
  ],

  /** None listed on the resume yet. */
  internships: [],
  training: [],
  volunteering: [],
  currentlyExploring: [],
};

/** Skills exactly as grouped on the resume. No proficiency levels: she sets those herself. */
export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: "Generative AI & LLMs",
    items: ["LangChain", "Retrieval-Augmented Generation (RAG)", "FAISS Vector Search", "OpenRouter API", "LLM Prompt Engineering", "Structured JSON Constraints", "Hugging Face Transformers", "PyTorch"],
  },
  {
    title: "AI Application Engineering",
    items: ["Modular Inference Pipelines", "Prompt Optimization", "Hallucination Reduction", "Parseable Output Schema Validation", "REST API Integration", "NLP Query Classification"],
  },
  { title: "Programming languages", items: ["Python (OOP, Async)", "SQL", "JavaScript", "TypeScript", "Java", "C"] },
  { title: "Frameworks", items: ["FastAPI", "Flask", "Streamlit", "React"] },
  { title: "Web development", items: ["React", "HTML5/CSS3", "Tailwind CSS", "Vite"] },
  { title: "Databases", items: ["Relational Databases (SQL)", "FAISS"] },
  {
    title: "Developer tools",
    items: ["Git", "GitHub", "GitHub Actions", "Vercel", "Chrome Storage API", "Chrome Extension Manifest V3", "JSON"],
  },
  {
    title: "Software engineering",
    items: ["Object-Oriented Design", "Modular Architecture", "Separation of Concerns", "Data Structures & Algorithms", "Automated Testing", "Debugging", "CI/CD Pipelines", "Agile/Scrum"],
  },
];

/** The five skill lines exactly as they appear on the resume document. */
export const RESUME_SKILLS: [string, string][] = [
  ["Generative AI & LLMs", "LangChain, Retrieval-Augmented Generation (RAG), FAISS Vector Search, OpenRouter API, LLM Prompt Engineering, Structured JSON Constraints, Hugging Face Transformers, PyTorch."],
  ["AI Application Engineering", "Modular Inference Pipelines, Prompt Optimization, Hallucination Reduction, Parseable Output Schema Validation, REST API Integration, NLP Query Classification."],
  ["Languages & Frameworks", "Python (OOP, Async), SQL, JavaScript, TypeScript, Java, C, FastAPI, Flask, Streamlit, React, HTML5/CSS3, Tailwind CSS."],
  ["Databases & Tools", "Relational Databases (SQL), FAISS, Git, GitHub, GitHub Actions, Vercel, Chrome Storage API, Chrome Extension Manifest V3, Vite, JSON."],
  ["Software Engineering", "Object-Oriented Design, Modular Architecture, Separation of Concerns, Data Structures & Algorithms, Automated Testing, Debugging, CI/CD Pipelines, Agile/Scrum."],
];

export const PROJECTS: Project[] = [
  {
    slug: "scamshield-ai",
    name: "ScamShield AI",
    tagline: "LLM Fraud Detection Web Application",
    when: "2025 – 2026",
    category: "AI · safety",
    stack: ["Python", "FastAPI", "Streamlit", "OpenRouter API"],
    short: "An AI-powered platform for identifying suspicious opportunities, scams and potentially misleading career decisions.",
    built: [
      "Built and deployed a production AI web application classifying scam messages, fake job offers, and financial fraud using LLM-based reasoning via OpenRouter API, serving real users as a live cloud service.",
      "Architected a reusable modular inference pipeline fully decoupling model calls from UI logic, enabling seamless model swaps with zero code changes and reducing maintenance overhead.",
      "Engineered structured JSON prompt constraints to enforce consistent, parseable LLM outputs, measurably reducing hallucination rates and achieving reliable multi-class fraud classification.",
      "Managed the full release pipeline on Streamlit Community Cloud, gaining direct experience in cloud service deployment, availability monitoring, and live application performance.",
    ],
    problem: null,
    solution: null,
    contribution: null,
    features: ["Classifies scam messages, fake job offers and financial fraud", "Model-agnostic inference pipeline", "Structured JSON outputs for reliable classification"],
    challenges: null,
    lessons: null,
    repo: "https://github.com/JayalaxmiRN/ScamShield-AI",
    live: null, // Streamlit Community Cloud URL not supplied yet
    screenshots: [],
    accent: "var(--red)",
  },
  {
    slug: "nopilot",
    name: "NoPilot",
    tagline: "AI Usage & NLP Analytics Engine",
    when: "2025 – 2026",
    category: "Chrome extension · privacy",
    stack: ["Chrome Extension Manifest V3", "JavaScript", "Python"],
    short: "A local-first AI usage tracker designed to encourage responsible AI usage and prevent overdependence on AI tools.",
    built: [
      "Engineered a Chrome browser extension tracking and classifying AI tool usage across 4 major platforms (ChatGPT, Gemini, Claude, Perplexity), enabling users to audit prompt patterns and session metrics.",
      "Designed and implemented a rule-based NLP classification pipeline executing real-time query categorization entirely client-side, eliminating cloud dependency and reducing user data exposure to zero.",
      "Built persistent analytics dashboards using Chrome Storage API with an on-device, privacy-first architecture with zero external network calls, directly mirroring production monitoring patterns.",
      "Structured the codebase with strict separation of concerns across background scripts, content scripts, and popup UI modules by applying OOP and modular design principles.",
    ],
    problem: null,
    solution: null,
    contribution: null,
    features: ["Tracks usage across ChatGPT, Gemini, Claude and Perplexity", "Client-side NLP query classification", "On-device dashboards with zero external network calls"],
    challenges: null,
    lessons: null,
    repo: "https://github.com/JayalaxmiRN/nopilot",
    live: null,
    screenshots: [],
    accent: "var(--green)",
  },
  {
    slug: "your-daily-navigator",
    name: "Your Daily Navigator",
    tagline: "Intelligent Task Prioritization App",
    when: "2025",
    category: "Productivity · web app",
    stack: ["React", "TypeScript", "GitHub Actions", "Vercel"],
    short: "A productivity app that ranks tasks by urgency, effort and energy level to reduce decision fatigue.",
    built: [
      "Built a full-stack React and TypeScript productivity application ranking tasks by urgency, effort, and energy level using a custom heuristic scheduling algorithm to reduce decision fatigue.",
      "Designed a dynamic task-scheduling engine applying algorithmic complexity trade-offs to deliver fast O(n log n) ranking over variable task lists in real time.",
      "Configured end-to-end CI/CD deployment pipelines via GitHub-Vercel integration, enabling automatic deployments on every commit push and reducing release turnaround.",
    ],
    problem: null,
    solution: null,
    contribution: null,
    features: ["Ranks tasks by urgency, effort and energy", "O(n log n) real-time ranking", "Auto-deploys on every push"],
    challenges: null,
    lessons: null,
    repo: "https://github.com/JayalaxmiRN/your-daily-navigator",
    live: "https://your-daily-navigator.vercel.app",
    screenshots: [],
    accent: "var(--yellow)",
  },
];
