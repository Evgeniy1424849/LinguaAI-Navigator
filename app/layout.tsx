import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme";
import { siteUrl } from "@/lib/types";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "LinguaAI Navigator — умный подбор курсов и репетиторов", template: "%s · LinguaAI Navigator" },
  description: "Найдите идеальный курс или репетитора за 30 секунд с помощью ИИ: 20 языков, онлайн-школы, разговорные клубы и подготовка к IELTS, DELE, HSK, TOPIK.",
  keywords: ["репетитор английского", "курсы испанского", "французский язык", "корейский язык", "китайский язык", "IELTS", "DELE", "DELF", "онлайн-школа"],
  openGraph: { type: "website", locale: "ru_RU", siteName: "LinguaAI Navigator" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#6366f1" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Unbounded:wght@500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
