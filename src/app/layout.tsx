import type {Metadata} from "next";
import {AnalyticsConsent} from "@/components/analytics-consent";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "ApplyWise — Truthful job application copilot",
    template: "%s · ApplyWise",
  },
  description: "Turn your verified career profile and a job description into a targeted, truthful application kit.",
  keywords: ["resume tailoring", "job applications", "career suite", "ATS resume", "interview prep", "career coach"],
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-on-surface font-body-md antialiased selection:bg-primary-container/20 selection:text-primary">
        {children}
        <AnalyticsConsent />
      </body>
    </html>
  );
}

