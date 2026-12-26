import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kandukuri Bhargavi — Computer Science Student & Aspiring Software Developer",
    template: "%s | Kandukuri Bhargavi",
  },
  description:
    "Personal portfolio of Kandukuri Bhargavi, Computer Science undergraduate at Hyderabad Institute of Technology and Management (Class of 2028). Explore academic background, technical skills, projects, achievements, certifications, and resume.",
  keywords: [
    "Kandukuri Bhargavi",
    "Computer Science Student",
    "Aspiring Software Developer",
    "Hyderabad Institute of Technology and Management",
    "Software Developer Portfolio",
    "Hyderabad",
  ],
  authors: [{ name: "Kandukuri Bhargavi" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Kandukuri Bhargavi",
    title: "Kandukuri Bhargavi — Computer Science Student & Aspiring Software Developer",
    description:
      "Explore the portfolio of Kandukuri Bhargavi — Computer Science undergraduate at HITAM, Class of 2028.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kandukuri Bhargavi — Portfolio",
    description: "Computer Science Student | Aspiring Software Developer",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFDF8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${playfair.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#FFFDF8] text-[#35243D] antialiased">
        {children}
      </body>
    </html>
  );
}
