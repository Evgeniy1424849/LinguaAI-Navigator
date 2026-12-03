"use client";
import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { Modal } from "./ui/modal";
import { Flag } from "./flag";
import { useCatalog } from "@/lib/saved";
import { LANGUAGES, LANGUAGE_META, type Item, type Language } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Searchable grid of every supported language with the number of catalog entries. */
export function LanguagePicker({ open, onClose, value, onChange, items }: {
  open: boolean; onClose: () => void; value: Language | null; onChange: (l: Language | null) => void; items?: Item[];
}) {
  const [q, setQ] = useState("");
  const catalog = useCatalog(open, items);
  const counts = useMemo(() => {
    const c: Partial<Record<Language, number>> = {};
    (catalog ?? []).forEach((i) => (c[i.language] = (c[i.language] ?? 0) + 1));
    return c;
  }, [catalog]);
  const needle = q.trim().toLowerCase();
  const list = LANGUAGES.filter((l) => {
    const m = LANGUAGE_META[l];
    return !needle || [m.label, m.native, l, ...m.keywords].some((s) => s.toLowerCase().includes(needle));
  });
  const choose = (l: Language | null) => { onChange(l); onClose(); setQ(""); };

  return (
    <Modal open={open} onClose={onClose} className="sm:max-w-3xl">
      <h2 className="font-display mb-1 text-xl font-semibold">Выберите язык</h2>
      <p className="mb-4 text-sm text-muted-foreground">{LANGUAGES.length} языков · можно искать по-русски, на самом языке или по экзамену (HSK, JLPT, Goethe…)</p>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input id="lang-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Например: корейский, Deutsch, TOPIK"
          className="h-11 w-full rounded-xl border bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {!needle && (
          <button onClick={() => choose(null)} className={cn("flex items-center gap-2.5 rounded-xl border p-3 text-left transition hover:border-primary/60", value === null && "border-primary bg-primary/10")}>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-muted text-sm">🌐</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">Все языки</span><span className="text-[11px] text-muted-foreground">{catalog ? catalog.length : "…"} вариантов</span></span>
          </button>
        )}
        {list.map((l) => {
          const m = LANGUAGE_META[l], n = counts[l] ?? 0;
          return (
            <button key={l} onClick={() => choose(l)} className={cn("flex items-center gap-2.5 rounded-xl border p-3 text-left transition hover:border-primary/60", value === l && "border-primary bg-primary/10")}>
              <Flag lang={l} className="text-[28px]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{m.label}</span>
                <span className="block truncate text-[11px] text-muted-foreground">{m.native} · {catalog ? n : "…"}</span>
              </span>
              {value === l && <Check className="h-4 w-4 shrink-0 text-primary" />}
            </button>
          );
        })}
      </div>
      {list.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">Такого языка пока нет в каталоге.</p>}
    </Modal>
  );
}
