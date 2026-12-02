import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/lib/fonts";
import { SiteDataProvider } from "@/lib/site-data";
import "./globals.css";

const title = "Jayalaxmi Nathi | AI, Technology & Creative Projects";
const description =
  "The portfolio of Jayalaxmi Nathi, a Computer Science Engineering student building AI applications, LLM pipelines and full-stack web systems. Open the box to explore.";

export const metadata: Metadata = {
  metadataBase: new URL("https://jayalaxmi-nathi.vercel.app"),
  title,
  description,
  applicationName: "Jayalaxmi Nathi",
  authors: [{ name: "Jayalaxmi Nathi" }],
  creator: "Jayalaxmi Nathi",
  openGraph: {
    title,
    description,
    siteName: "Jayalaxmi Nathi",
    type: "website",
    url: "/",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#0e0e0e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} antialiased`}>
      <body>
        <SiteDataProvider>{children}</SiteDataProvider>
      </body>
    </html>
  );
}
