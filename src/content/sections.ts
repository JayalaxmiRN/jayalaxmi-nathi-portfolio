/**
 * The ten boxes inside the main box.
 * Sizes are in px (width, height, depth). `packing` is what each box
 * will hold once it's built. These lists come from the brief, not invented content.
 */
export type StickerColor = "red" | "green" | "yellow" | "cream";

export type Section = {
  id: string;
  n: string;
  title: string;
  caption: string;
  w: number;
  h: number;
  d: number;
  tilt: number;
  dy: number;
  sticker?: { text: string; color: StickerColor; pos: "tl" | "tr" | "br" };
  packing: string[];
};

export const SECTIONS: Section[] = [
  {
    id: "about", n: "01", title: "About me", caption: "about me", w: 150, h: 108, d: 118, tilt: -3, dy: 10,
    sticker: { text: "hi!", color: "yellow", pos: "tr" },
    packing: ["Who I am and what I study", "Interests, aspirations and my creative side", "AI, ML and software: why I care", "Personal philosophy", "Photo (waiting for yours)"],
  },
  {
    id: "resume", n: "02", title: "My resume", caption: "resume", w: 124, h: 142, d: 92, tilt: 2, dy: -6,
    sticker: { text: "PDF", color: "cream", pos: "tl" },
    packing: ["Resume preview", "Download PDF / open in new tab", "Upload a new version (admin only)"],
  },
  {
    id: "projects", n: "03", title: "My projects", caption: "projects ★", w: 178, h: 118, d: 132, tilt: -1, dy: 0,
    sticker: { text: "fragile", color: "red", pos: "tr" },
    packing: ["ScamShield AI", "NoPilot", "Your Daily Navigator (on your resume)", "Refindly (waiting for details)", "Case studies with screenshots"],
  },
  {
    id: "github", n: "04", title: "GitHub & open source", caption: "github", w: 140, h: 100, d: 112, tilt: 3, dy: 14,
    sticker: { text: "open src", color: "green", pos: "br" },
    packing: ["Live repositories from the GitHub API", "Pull requests and contributions", "Repos you choose to feature"],
  },
  {
    id: "skills", n: "05", title: "My skills", caption: "skills", w: 118, h: 118, d: 118, tilt: -2, dy: -4,
    packing: ["Languages, web, AI/ML, frameworks, databases, tools", "Currently exploring", "Levels you set yourself"],
  },
  {
    id: "education", n: "06", title: "Education & experience", caption: "education", w: 162, h: 96, d: 112, tilt: 2, dy: 8,
    sticker: { text: "2028", color: "cream", pos: "tl" },
    packing: ["B.Tech CSE, MNR College of Engineering and Technology", "Relevant coursework", "Internships, training, volunteering (when added)"],
  },
  {
    id: "achievements", n: "07", title: "Achievements", caption: "achievements", w: 130, h: 110, d: 100, tilt: -3, dy: -2,
    sticker: { text: "★", color: "red", pos: "tr" },
    packing: ["Certificates as physical documents", "Hackathons, competitions, badges", "Image and PDF uploads"],
  },
  {
    id: "journal", n: "08", title: "My journal", caption: "journal", w: 150, h: 98, d: 120, tilt: 1, dy: 12,
    sticker: { text: "thoughts", color: "green", pos: "br" },
    packing: ["Notebook pages, letters, clippings", "Philosophy, books, reflections, random thoughts", "Write, edit, publish (admin only)"],
  },
  {
    id: "updates", n: "09", title: "Updates", caption: "updates", w: 120, h: 90, d: 100, tilt: -2, dy: 2,
    sticker: { text: "new", color: "yellow", pos: "tl" },
    packing: ["Dated milestone cards", "New projects, skills, certifications, events"],
  },
  {
    id: "connect", n: "10", title: "Connect with me", caption: "say hi", w: 140, h: 104, d: 110, tilt: 3, dy: -8,
    sticker: { text: "say hi", color: "red", pos: "tr" },
    packing: ["GitHub, LinkedIn, email", "Copy email, contact, resume download"],
  },
];
