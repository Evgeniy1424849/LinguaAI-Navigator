"use client";
import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/site";

const input = "h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/20";

/** Consent line shown under every public form (required by personal-data law). */
export function Consent({ action = "Отправить" }: { action?: string }) {
  return (
    <p className="text-[11px] leading-relaxed text-muted-foreground">
      Нажимая «{action}», вы соглашаетесь на обработку персональных данных согласно{" "}
      <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">политике конфиденциальности</Link>.
    </p>
  );
}

/** Support ticket or partner application → POST /api/leads with the matching kind. */
export function ContactForm({ kind, initialMessage = "", compact, onDone }: {
  kind: "support" | "partner"; initialMessage?: string; compact?: boolean; onDone?: () => void;
}) {
  const [form, setForm] = useState({ name: "", contact: "", message: initialMessage, website: "", who: "Онлайн-школа", langs: "", site: "" });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const partner = kind === "partner";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending"); setError(null);
    const message = partner
      ? [`Тип: ${form.who}`, form.langs && `Языки: ${form.langs}`, form.site && `Сайт/соцсети: ${form.site}`, form.message].filter(Boolean).join("\n")
      : form.message;
    try {
      const res = await fetch("/api/leads", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, name: form.name, contact: form.contact, message, website: form.website }),
      });
      const data = await res.json();
      if (!res.ok) {
        const fieldErr = data.details?.fieldErrors && Object.values(data.details.fieldErrors as Record<string, string[]>)[0]?.[0];
        throw new Error(fieldErr || data.error || "Не удалось отправить");
      }
      setState("done");
      onDone?.();
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  }

  if (state === "done")
    return (
      <div className={cn("text-center", compact ? "py-4" : "py-8")}>
        <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-500" />
        <div className="font-display mb-1 text-lg font-semibold">{partner ? "Заявка принята" : "Обращение отправлено"}</div>
        <p className="text-sm text-muted-foreground">
          {partner ? "Мы изучим профиль и свяжемся с вами в течение 2 рабочих дней." : `Ответим на ${form.contact} — ${SITE.responseTime}.`}
        </p>
      </div>
    );

  return (
    <form onSubmit={submit} className={cn("space-y-3", !compact && "space-y-4")}>
      <div className={cn("grid gap-3", !compact && "sm:grid-cols-2")}>
        <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">{partner ? "Контактное лицо" : "Ваше имя"}</span>
          <input name="name" className={input} value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" required minLength={2} maxLength={80} />
        </label>
        <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">Телефон, Telegram или email</span>
          <input name="contact" className={input} value={form.contact} onChange={(e) => set("contact", e.target.value)} placeholder="+7 777 123 45 67" required minLength={5} maxLength={120} />
        </label>
      </div>
      {partner && (
        <>
          <div>
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Кто вы</span>
            <div className="flex flex-wrap gap-1.5">
              {["Онлайн-школа", "Репетитор", "Разговорный клуб", "Языковой центр"].map((w) => (
                <button type="button" key={w} onClick={() => set("who", w)}
                  className={cn("rounded-full border px-3 py-1.5 text-xs font-medium transition", form.who === w ? "border-transparent bg-foreground text-background" : "text-muted-foreground hover:border-primary/50")}>{w}</button>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">Языки</span>
              <input name="langs" className={input} value={form.langs} onChange={(e) => set("langs", e.target.value)} placeholder="Английский, корейский" maxLength={200} />
            </label>
            <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">Сайт или соцсети</span>
              <input name="site" className={input} value={form.site} onChange={(e) => set("site", e.target.value)} placeholder="instagram.com/…" maxLength={200} />
            </label>
          </div>
        </>
      )}
      <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">{partner ? "О вас: опыт, форматы, цены" : "Ваш вопрос"}</span>
        <textarea name="message" rows={compact ? 3 : 4} className={cn(input, "h-auto py-2")} value={form.message} onChange={(e) => set("message", e.target.value)}
          placeholder={partner ? "Преподаём 6 лет, группы до 6 человек, от 25 000 ₸/мес" : "Опишите ситуацию — например, укажите курс и дату заявки"} required minLength={5} maxLength={1500} />
      </label>
      <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={form.website} onChange={(e) => set("website", e.target.value)} name="website" />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button disabled={state === "sending"} className="cta-gradient inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white disabled:opacity-70">
        {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {partner ? "Отправить заявку" : "Отправить"}
      </button>
      <Consent action={partner ? "Отправить заявку" : "Отправить"} />
    </form>
  );
}
