import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/header";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Juan Felix | Developer", template: "%s | Juan Felix" },
  description: "The portfolio and projects of Juan Felix, a software developer based in Indonesia.",
  openGraph: {
    title: "Juan Felix | Developer",
    description: "Portfolio and projects by Juan Felix, a software developer based in Indonesia.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="container footer-inner">
            <p>© Juan Felix. Built with care in Indonesia.</p>
            <div className="footer-links">
              <a href="https://github.com/juanfelix1606">GitHub</a>
              <a href="https://www.linkedin.com/in/juan-felix-b4322841b/" target="_blank" rel="noreferrer">LinkedIn</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
