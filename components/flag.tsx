import { useId } from "react";
import type { Language } from "@/lib/types";
import { cn } from "@/lib/utils";

/** SVG flags: emoji flags don't render on Windows (they show as "GB", "ES", "FR"). */
function Svg({ lang }: { lang: Language }) {
  const id = useId().replace(/:/g, "");
  if (lang === "fr")
    return (
      <svg viewBox="0 0 3 2" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <rect width="1" height="2" fill="#0055A4" /><rect x="1" width="1" height="2" fill="#fff" /><rect x="2" width="1" height="2" fill="#EF4135" />
      </svg>
    );
  if (lang === "es")
    return (
      <svg viewBox="0 0 3 2" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <rect width="3" height="2" fill="#AA151B" /><rect y="0.5" width="3" height="1" fill="#F1BF00" />
      </svg>
    );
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
