import type { Metadata } from "next";
import {
  Inter,
  Noto_Sans_Thai,
  Noto_Serif_Thai,
  Geist_Mono,
  IBM_Plex_Serif,
} from "next/font/google";
import "./globals.css";
import { TopBar } from "@/components/TopBar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai"],
  variable: "--font-noto-sans-thai",
  display: "swap",
});
const notoSerifThai = Noto_Serif_Thai({
  subsets: ["thai"],
  variable: "--font-noto-serif-thai",
  display: "swap",
});
const plexSerif = IBM_Plex_Serif({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-serif",
  display: "swap",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AWS Developer Associate (DVA-C02) — โน้ตทบทวนสอบ",
  description:
    "สรุปเนื้อหาทบทวนสอบ AWS Certified Developer Associate (DVA-C02) ภาษาไทย เรียงตามคอร์ส Stephane Maarek พร้อมแบบทดสอบท้ายบท",
};

// Set theme (data-theme) + saved font size before paint to avoid flashes.
const bootScript = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.setAttribute('data-theme',d?'dark':'light');var f=localStorage.getItem('fontSize');if(f){document.documentElement.setAttribute('data-fontboot',f);}}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${inter.variable} ${notoSansThai.variable} ${notoSerifThai.variable} ${plexSerif.variable} ${geistMono.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="min-h-full">
        <TopBar />
        <main>{children}</main>
      </body>
    </html>
  );
}
