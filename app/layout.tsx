import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PulseHub | Modern Community & Social Platform",
  description: "A full-stack social media application featuring real-time voting, user reputation scores, Hacker News gravity ranking, soft deletes, and post rate limits.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased selection:bg-sky-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
