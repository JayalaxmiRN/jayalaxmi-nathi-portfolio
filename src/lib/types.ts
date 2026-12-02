export type Entry = { title: string; org: string; when: string; notes: string };

export type ProfileContent = {
  name: string;
  headline: string;
  summary: string;
  location: string;
  email: string;
  photo: string | null;
  about: {
    intro: string | null;
    interests: string | null;
    aspirations: string | null;
    creativeSide: string | null;
    philosophy: string | null;
  };
  links: {
    github: string;
    linkedin: string;
    instagram: string | null;
    other: { label: string; url: string }[];
  };
  githubUser: string;
  /** Repo names to feature in the GitHub box. */
  featuredRepos: string[];
  education: {
    school: string;
    place: string;
    degree: string;
    when: string;
    coursework: string[];
    details: string | null;
  }[];
  internships: Entry[];
  training: Entry[];
  volunteering: Entry[];
  currentlyExploring: string[];
};

export type SkillGroup = { title: string; items: string[] };

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  when: string;
  category: string;
  stack: string[];
  short: string;
  built: string[];
  problem: string | null;
  solution: string | null;
  contribution: string | null;
  features: string[];
  challenges: string | null;
  lessons: string | null;
  repo: string;
  live: string | null;
  screenshots: string[];
  accent: string;
};

export type ResumeFile = { url: string; name: string; uploadedAt: string };

export type Post = {
  id: string;
  title: string;
  slug: string;
  body: string;
  excerpt: string | null;
  category: string | null;
  tags: string[];
  cover_url: string | null;
  paper: "notebook" | "letter" | "clipping";
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export const ACHIEVEMENT_KINDS = ["certification", "hackathon", "competition", "award", "academic", "open-source", "internship", "milestone"] as const;
export type Achievement = {
  id: string;
  title: string;
  kind: (typeof ACHIEVEMENT_KINDS)[number];
  issuer: string | null;
  date: string | null;
  description: string | null;
  link: string | null;
  file_url: string | null;
  file_type: "image" | "pdf" | null;
  published: boolean;
  sort: number;
};

export const UPDATE_KINDS = ["project", "skill", "certification", "internship", "event", "achievement", "learning", "milestone"] as const;
export type Update = {
  id: string;
  title: string;
  body: string | null;
  kind: (typeof UPDATE_KINDS)[number];
  date: string;
  link: string | null;
  image_url: string | null;
  published: boolean;
};

/** Keys stored in the site_content table. */
export type ContentMap = {
  profile: ProfileContent;
  projects: Project[];
  skills: SkillGroup[];
  resume: ResumeFile | null;
};
export type ContentKey = keyof ContentMap;
