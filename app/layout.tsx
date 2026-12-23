import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { DemoAuthProvider } from "@/components/layout/DemoRoleContext";
import { DemoRoleBar } from "@/components/layout/DemoRoleBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SchoolDekho Pakistan — Verified School Discovery & Campus Visits",
  description:
    "Pakistan's premier school discovery and campus visit marketplace for discerning parents. Explore verified Cambridge, IB, FBISE, and AKU-EB institutions with transparent PKR fee schedules and curated tours.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${playfair.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col font-sans bg-ivory-100 text-charcoal-900 selection:bg-forest-200 selection:text-forest-950">
        <DemoAuthProvider>
          <DemoRoleBar />
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
        </DemoAuthProvider>
      </body>
    </html>
  );
}
