import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Next.js downloads the font when building, so visitors get it from our site.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Company search by name, old name or number",
  description:
    "Find a company even when the name is misspelt, outdated or shared by several companies. A demo with 600 made-up Indian companies.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
