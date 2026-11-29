import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-bricolage",
});

export const metadata: Metadata = {
  title: "coy. — Discover",
  description: "Swipe-based discovery tab for Coy with mutual-only matching.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bricolage.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F8F7FA] text-[#15121D] font-sans selection:bg-[#FF3D81] selection:text-white">
        {children}
      </body>
    </html>
  );
}
