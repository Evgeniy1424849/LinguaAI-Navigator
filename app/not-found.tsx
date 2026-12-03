import Link from "next/link";
import { Compass } from "lucide-react";
import { PageShell } from "@/components/page-shell";

export default function NotFound() {
  return (
    <PageShell>
      <div className="mx-auto grid min-h-[60vh] max-w-xl place-items-center px-4 py-20 text-center">
        <div>
          <span className="mb-5 inline-grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary"><Compass className="h-8 w-8" /></span>
          <div className="font-display mb-2 text-6xl font-semibold text-gradient">404</div>
          <h1 className="font-display mb-3 text-2xl font-semibold">Такой страницы нет</h1>
          <p className="mb-6 text-muted-foreground">Возможно, курс сняли с публикации или ссылка устарела. Навигатор поможет найти замену.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/#catalog" className="cta-gradient inline-flex h-11 items-center rounded-xl px-5 text-sm font-semibold text-white">В каталог</Link>
            <Link href="/support" className="inline-flex h-11 items-center rounded-xl border px-5 text-sm font-semibold">Поддержка</Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
