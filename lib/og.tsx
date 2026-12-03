import "server-only";
import { readFile } from "fs/promises";
import path from "path";
import { ImageResponse } from "next/og";
import { LANGUAGE_INFO, type Language } from "./languages";

export const OG_SIZE = { width: 1200, height: 630 };
const FLAG_BG: Partial<Record<Language, string>> = {
  en: "linear-gradient(135deg,#012169,#C8102E)",
  es: "linear-gradient(135deg,#AA151B,#F1BF00)",
  fr: "linear-gradient(135deg,#0055A4,#EF4135)",
};
const flagBg = (l: Language) => FLAG_BG[l] ?? `linear-gradient(135deg,${LANGUAGE_INFO[l].color},#1e1b4b)`;

async function fonts() {
  const dir = path.join(process.cwd(), "node_modules/@fontsource/inter/files");
  const subsets = ["latin", "latin-ext", "cyrillic"] as const;
  const weights = [400, 700] as const;
  // One family per subset; satori falls back through them glyph by glyph.
  return Promise.all(
    subsets.flatMap((sub) =>
      weights.map(async (weight) => ({ name: `Inter-${sub}`, weight, data: await readFile(path.join(dir, `inter-${sub}-${weight}-normal.woff`)) })),
    ),
  );
}

/** Social preview card (Telegram, WhatsApp, Facebook…) with Cyrillic-capable font. */
export async function ogImage({ eyebrow, title, subtitle, lang }: { eyebrow: string; title: string; subtitle?: string; lang?: Language }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72,
        backgroundColor: "#07070f",
        backgroundImage: "radial-gradient(circle at 85% 20%, #4c1d95 0%, transparent 45%), radial-gradient(circle at 10% 90%, #1e3a8a 0%, transparent 45%)",
        color: "#fff", fontFamily: "Inter-latin, Inter-latin-ext, Inter-cyrillic" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 56, height: 56, borderRadius: 999, backgroundImage: "radial-gradient(circle at 35% 30%, #c7d2fe, #6366f1 45%, #3b0764)", boxShadow: "0 0 40px #6366f1" }} />
          <div style={{ fontSize: 30, fontWeight: 700 }}>LinguaAI Navigator</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "#a5b4fc" }}>
            {lang && <div style={{ width: 44, height: 44, borderRadius: 999, backgroundImage: flagBg(lang) }} />}
            {eyebrow}
          </div>
          <div style={{ fontSize: title.length > 40 ? 60 : 72, fontWeight: 700, lineHeight: 1.08, maxWidth: 1000 }}>{title}</div>
          {subtitle && <div style={{ fontSize: 30, color: "#cbd5e1" }}>{subtitle}</div>}
        </div>
        <div style={{ display: "flex", height: 8, borderRadius: 8, backgroundImage: "linear-gradient(90deg,#3b82f6,#7c3aed,#22d3ee)" }} />
      </div>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}
