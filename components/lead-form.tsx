"use client";
import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Modal } from "./ui/modal";
import { Flag } from "./flag";
import type { Item } from "@/lib/types";
import { cn, formatKZT } from "@/lib/utils";
import { PRICE_UNIT_LABEL } from "@/lib/types";

const TIMES = ["Утро", "День", "Вечер", "Выходные"];
const input = "h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/20";

export function LeadModal({ item, open, onClose }: { item: Item; open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", contact: "", preferred_time: "", message: "", website: "" });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending"); setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, item_id: item.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        const fieldErr = data.details?.fieldErrors && Object.values(data.details.fieldErrors as Record<string, string[]>)[0]?.[0];
        throw new Error(fieldErr || data.error || "Не удалось отправить заявку");
      }
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  }

  const close = () => { onClose(); setTimeout(() => setState("idle"), 300); };

  return (
    <Modal open={open} onClose={close} className="sm:max-w-md">
      {state === "done" ? (
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-emerald-500" />
          <h2 className="font-display mb-2 text-xl font-semibold">Заявка отправлена</h2>
          <p className="mb-6 text-sm text-muted-foreground">«{item.title}» свяжется с вами по контакту <span className="font-medium text-foreground">{form.contact}</span>, обычно в течение дня.</p>
          <button onClick={close} className="h-11 w-full rounded-xl bg-foreground text-sm font-semibold text-background">Готово</button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <h2 className="font-display mb-1 text-xl font-semibold">Записаться</h2>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Flag lang={item.language} /> <span className="truncate">{item.title}</span>
              <span className="ml-auto shrink-0 font-semibold text-foreground">{formatKZT(item.price)} <span className="font-normal text-muted-foreground">{PRICE_UNIT_LABEL[item.price_unit]}</span></span>
            </div>
          </div>
          <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">Ваше имя</span>
            <input id="lead-name" className={input} value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" required minLength={2} />
          </label>
          <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">Телефон, Telegram или email</span>
            <input id="lead-contact" className={input} value={form.contact} onChange={(e) => set("contact", e.target.value)} placeholder="+7 777 123 45 67 или @username" autoComplete="tel" required minLength={5} />
          </label>
          <div>
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Удобное время</span>
            <div className="flex flex-wrap gap-1.5">
              {TIMES.map((t) => (
                <button type="button" key={t} onClick={() => set("preferred_time", form.preferred_time === t ? "" : t)}
                  className={cn("rounded-full border px-3 py-1.5 text-xs font-medium transition", form.preferred_time === t ? "border-transparent bg-foreground text-background" : "text-muted-foreground hover:border-primary/50")}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">Комментарий (необязательно)</span>
            <textarea id="lead-message" rows={3} className={cn(input, "h-auto py-2")} value={form.message} onChange={(e) => set("message", e.target.value)} placeholder="Уровень, цель, вопросы к преподавателю" maxLength={1000} />
          </label>
          {/* honeypot */}
          <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={form.website} onChange={(e) => set("website", e.target.value)} name="website" />
          {error && <p className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
          <button disabled={state === "sending"} className="cta-gradient inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white">
            {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Отправить заявку
          </button>
          <p className="text-center text-[11px] text-muted-foreground">Нажимая кнопку, вы соглашаетесь на обработку контактных данных для связи по заявке.</p>
        </form>
      )}
    </Modal>
  );
}

/** Button + its own modal, so any card or page can offer enrollment. */
export function EnrollButton({ item, className, children }: { item: Item; className?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>{children}</button>
      <LeadModal item={item} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
