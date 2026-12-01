import { Fragment } from "react";

/** Minimal, safe markdown: **bold**, line breaks, numbered/bulleted lists. No HTML injection. */
export function Markdown({ text }: { text: string }) {
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
    );
  return (
    <div className="space-y-2">
      {text.split(/\n{2,}/).map((block, i) => (
        <div key={i} className="space-y-1">
          {block.split("\n").map((line, j) => {
            const li = line.match(/^\s*(\d+\.|[-•])\s+(.*)$/);
            return li ? (
              <div key={j} className="flex gap-2"><span className="shrink-0 font-semibold text-primary">{li[1]}</span><span>{inline(li[2])}</span></div>
            ) : (
              <p key={j} className={line.startsWith("   ") ? "pl-6 text-muted-foreground" : ""}>{inline(line.trim())}</p>
            );
          })}
        </div>
      ))}
    </div>
  );
}
