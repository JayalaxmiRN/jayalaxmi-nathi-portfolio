import { Caveat, Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

// Approved pairing: B · Editorial Studio
// Headings: Space Grotesk · Body: Inter · Labels: JetBrains Mono · Handwriting: Caveat
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--ff-space-grotesk", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--ff-inter", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--ff-jetbrains", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--ff-caveat", display: "swap" });

export const fontVariables = [spaceGrotesk, inter, jetbrains, caveat].map((f) => f.variable).join(" ");
