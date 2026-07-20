import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

// haffer -> Inter (workhorse), perfectlyNineties -> Playfair Display
// (chunky editorial display face) per the Micro design spec's own substitutes;
// the real licensed faces aren't available here.
const inter = Inter({ subsets: ["latin"], variable: "--font-body" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "LifeVault AI — Never sell expired stock again",
  description:
    "Scan any product, let AI read the expiry date, and get alerted before it lapses. Built for pharmacies and grocery stores.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-body">{children}</body>
    </html>
  );
}
