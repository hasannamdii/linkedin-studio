import type { Metadata } from "next";
import { Vazirmatn, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-vazirmatn",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LinkedIn 3-Agent Studio | استودیو هوشمند لینکدین",
  description:
    "Bilingual iOS-inspired 3-Agent LinkedIn Pain-Point Research & Brand Ghostwriter Studio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${jakarta.variable} h-full dark`}
    >
      <body className="min-h-full bg-[#050507] text-white antialiased selection:bg-white/20">
        {children}
      </body>
    </html>
  );
}
