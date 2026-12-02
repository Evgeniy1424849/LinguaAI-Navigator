import Link from "next/link";
import { Logo } from "./header";
import { LANGUAGES, LANGUAGE_META, LANGUAGE_SLUG } from "@/lib/types";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO === "1";

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm sm:grid-cols-[1.4fr_1fr_1fr] sm:px-6">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-muted-foreground">ИИ-навигатор по курсам и репетиторам английского, испанского и французского.</p>
        </div>
        <nav className={IS_DEMO ? "hidden" : "space-y-2"}>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Языки</div>
          {LANGUAGES.map((l) => (
            <Link key={l} href={`/learn/${LANGUAGE_SLUG[l]}`} className="block hover:text-primary">{LANGUAGE_META[l].label} язык</Link>
          ))}
        </nav>
        <nav className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Сервис</div>
          <Link href="/#catalog" className="block hover:text-primary">Каталог</Link>
          <Link href="/admin" className="block hover:text-primary">Кабинет</Link>
        </nav>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} LinguaAI Navigator · Демо-данные</div>
    </footer>
  );
}
