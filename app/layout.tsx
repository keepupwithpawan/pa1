import type { Metadata } from "next";
import { SiteAnalytics } from "../components/SiteAnalytics";
import { ThemeSync } from "../components/ThemeSync";
import { THEME_SCRIPT } from "../lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pawan Kamat - Frontend Engineer",
  description: "Portfolio of a Frontend Engineer",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Shadows+Into+Light&display=swap"
          rel="stylesheet"
        ></link>
        <link
          href="https://api.fontshare.com/v2/css?f[]=gambetta@400&display=swap"
          rel="stylesheet"
        ></link>
      </head>
      <body>
        {children}
        <ThemeSync />
        <SiteAnalytics />
      </body>
    </html>
  );
}
