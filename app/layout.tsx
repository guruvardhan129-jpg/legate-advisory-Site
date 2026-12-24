import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Legate Advisory | IT Consulting, Data & Managed Services",
  description: "Remote-first IT consulting and managed services. Migrate legacy reports to Power BI, Tableau, Qlik or Microsoft Fabric with Legate Advisory.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preload" as="font" href="/fonts/inter-700.woff" type="font/woff" crossOrigin="anonymous" />
        <link rel="preload" as="font" href="/fonts/inter-400.woff" type="font/woff" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
