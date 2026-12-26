import type { Metadata } from "next";
import { DotGothic16, Pixelify_Sans } from "next/font/google";
import "./globals.css";

// Big titles only.
const pixelify = Pixelify_Sans({
  variable: "--font-pixelify",
  subsets: ["latin"],
});

// Everything else: labels, numbers, buttons.
const dotGothic = DotGothic16({
  variable: "--font-dotgothic",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tee Drop",
  description: "A cozy pixel block-stacking game at a night train station.",
};

// The root layout wraps every page, so fonts and page-wide styles live here.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${pixelify.variable} ${dotGothic.variable}`}>
      <body className="min-h-dvh bg-night font-body text-white">{children}</body>
    </html>
  );
}
