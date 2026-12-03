import Link from "next/link";
import { Logo } from "./header";
import { CookieBanner } from "./cookie-banner";
import { LANGUAGES, LANGUAGE_META, LANGUAGE_SLUG } from "@/lib/types";
import { SITE, supportChannels } from "@/lib/site";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
const head = "mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export function Footer() {
  const channels = supportChannels();
  return (
    <footer className="border-t">
      <div className={`mx-auto grid max-w-7xl gap-8 px-4 py-12 text-sm sm:grid-cols-2 sm:px-6 ${IS_DEMO ? "lg:grid-cols-[1.5fr_1fr_1fr]" : "lg:grid-cols-[1.3fr_2fr_1fr_1fr]"}`}>
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-muted-foreground">ИИ-навигатор по курсам и репетиторам: {LANGUAGES.length} языков — от английского до корейского и казахского.</p>
          <div className="space-y-1 text-xs text-muted-foreground">
            {channels.map((c) => <a key={c.id} href={c.href} target="_blank" rel="noreferrer" className="block hover:text-primary">{c.label}: {c.value}</a>)}
            <div>Поддержка: {SITE.hours}</div>
          </div>
        </div>
        <nav aria-label="Языки" className={IS_DEMO ? "hidden" : ""}>
          <div className={head}>Языки</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 md:grid-cols-3">
            {LANGUAGES.map((l) => (
              <Link key={l} href={`/learn/${LANGUAGE_SLUG[l]}`} className="truncate hover:text-primary">{LANGUAGE_META[l].label}</Link>
            ))}
          </div>
        </nav>
        <nav aria-label="Сервис" className="space-y-1.5">
          <div className={head}>Сервис</div>
          <Link href="/#catalog" className="block hover:text-primary">Каталог</Link>
          <Link href="/support" className="block hover:text-primary">Центр помощи</Link>
          <Link href="/partners" className="block hover:text-primary">Школам и репетиторам</Link>
          <Link href="/admin" className="block hover:text-primary">Кабинет</Link>
        </nav>
        <nav aria-label="Документы" className="space-y-1.5">
          <div className={head}>Документы</div>
          <Link href="/privacy" className="block hover:text-primary">Политика конфиденциальности</Link>
          <Link href="/terms" className="block hover:text-primary">Пользовательское соглашение</Link>
        </nav>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} {SITE.company}{IS_DEMO ? " · Демо-данные" : ""}</div>
      <CookieBanner />
    </footer>
  );
}
