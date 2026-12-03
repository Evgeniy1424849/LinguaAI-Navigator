import { useId } from "react";
import { LANGUAGE_INFO, type Language } from "@/lib/languages";
import { cn } from "@/lib/utils";

/** SVG flags: emoji flags don't render on Windows (they show as "GB", "ES", "FR"). */
const H = (colors: string[]) => ( // horizontal stripes
  <>{colors.map((c, i) => <rect key={i} y={(2 / colors.length) * i} width="3" height={2 / colors.length + 0.01} fill={c} />)}</>
);
const V = (colors: string[]) => ( // vertical stripes
  <>{colors.map((c, i) => <rect key={i} x={(3 / colors.length) * i} width={3 / colors.length + 0.01} height="2" fill={c} />)}</>
);
const star = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.42 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(3)},${(cy + rr * Math.sin(a)).toFixed(3)}`;
  }).join(" ");

/** Simplified flags on a 3×2 canvas (cropped to a circle by the wrapper). */
const FLAGS: Partial<Record<Language, React.ReactNode>> = {
  fr: V(["#0055A4", "#fff", "#EF4135"]),
  es: <>{H(["#AA151B", "#F1BF00", "#F1BF00", "#AA151B"])}</>,
  de: H(["#000", "#DD0000", "#FFCE00"]),
  it: V(["#009246", "#fff", "#CE2B37"]),
  pt: <><rect width="3" height="2" fill="#DA291C" /><rect width="1.2" height="2" fill="#046A38" /><circle cx="1.2" cy="1" r="0.42" fill="#FFE900" /></>,
  zh: <><rect width="3" height="2" fill="#EE1C25" /><polygon points={star(0.5, 0.5, 0.3)} fill="#FFFF00" />{[[1, 0.2], [1.2, 0.4], [1.2, 0.7], [1, 0.9]].map(([x, y]) => <polygon key={`${x}-${y}`} points={star(x, y, 0.1)} fill="#FFFF00" />)}</>,
  ja: <><rect width="3" height="2" fill="#fff" /><circle cx="1.5" cy="1" r="0.6" fill="#BC002D" /></>,
  ko: <><rect width="3" height="2" fill="#fff" /><path d="M0.9,1 a0.6,0.6 0 0 1 1.2,0 z" fill="#CD2E3A" /><path d="M0.9,1 a0.6,0.6 0 0 0 1.2,0 z" fill="#0047A0" /></>,
  ar: <><rect width="3" height="2" fill="#006C35" /><rect x="0.7" y="1.2" width="1.6" height="0.12" rx="0.06" fill="#fff" /><rect x="0.85" y="0.62" width="1.3" height="0.3" rx="0.1" fill="#fff" opacity="0.85" /></>,
  tr: <><rect width="3" height="2" fill="#E30A17" /><circle cx="1.25" cy="1" r="0.5" fill="#fff" /><circle cx="1.38" cy="1" r="0.4" fill="#E30A17" /><polygon points={star(2.0, 1, 0.22)} fill="#fff" /></>,
  ru: H(["#fff", "#0039A6", "#D52B1E"]),
  kk: <><rect width="3" height="2" fill="#00AFCA" /><circle cx="1.5" cy="0.92" r="0.38" fill="#FEC50C" /><path d="M1.05,1.45 q0.45,0.25 0.9,0" stroke="#FEC50C" strokeWidth="0.09" fill="none" /></>,
  uz: <><rect width="3" height="2" fill="#fff" /><rect width="3" height="0.64" fill="#0099B5" /><rect y="1.36" width="3" height="0.64" fill="#1EB53A" /><rect y="0.64" width="3" height="0.05" fill="#CE1126" /><rect y="1.31" width="3" height="0.05" fill="#CE1126" /></>,
  hi: <>{H(["#FF9933", "#fff", "#138808"])}<circle cx="1.5" cy="1" r="0.26" fill="none" stroke="#000080" strokeWidth="0.06" /></>,
  pl: H(["#fff", "#DC143C"]),
  nl: H(["#AE1C28", "#fff", "#21468B"]),
  uk: H(["#0057B7", "#FFD700"]),
  sv: <><rect width="3" height="2" fill="#006AA7" /><rect x="0.95" width="0.36" height="2" fill="#FECC00" /><rect y="0.82" width="3" height="0.36" fill="#FECC00" /></>,
  el: <>{H(["#0D5EAF", "#fff", "#0D5EAF", "#fff", "#0D5EAF", "#fff", "#0D5EAF", "#fff", "#0D5EAF"])}<rect width="1.1" height="1.1" fill="#0D5EAF" /><rect x="0.45" width="0.2" height="1.1" fill="#fff" /><rect y="0.45" width="1.1" height="0.2" fill="#fff" /></>,
};

function Svg({ lang }: { lang: Language }) {
  const id = useId().replace(/:/g, "");
  if (lang === "en")
    return (
      <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <clipPath id={`t${id}`}><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
        <rect width="60" height="30" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#t${id})`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </svg>
    );
  const flag = FLAGS[lang];
  return (
    <svg viewBox="0 0 3 2" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      {flag ?? (
        <>
          <rect width="3" height="2" fill={LANGUAGE_INFO[lang].color} />
          <text x="1.5" y="1.22" textAnchor="middle" fontSize="0.7" fontWeight="700" fill="#fff" fontFamily="system-ui">{lang.toUpperCase()}</text>
        </>
      )}
    </svg>
  );
}

export function Flag({ lang, className, round = true }: { lang: Language; className?: string; round?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block shrink-0 overflow-hidden align-[-0.2em] ring-1 ring-black/10 dark:ring-white/15",
        round ? "h-[1.1em] w-[1.1em] rounded-full" : "h-[0.85em] w-[1.25em] rounded-[3px]",
        className,
      )}
    >
      <Svg lang={lang} />
    </span>
  );
}
