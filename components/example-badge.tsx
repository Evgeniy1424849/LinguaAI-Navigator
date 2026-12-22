import { FlaskConical } from "lucide-react";
import { isExample } from "@/lib/example";
import { cn } from "@/lib/utils";

/** "Пример" label for made-up demo listings. Renders nothing for real ones. */
export function ExampleBadge({ item, className }: { item: { id: string }; className?: string }) {
  if (!isExample(item)) return null;
  return (
    <span title="Вымышленная карточка для демонстрации"
      className={cn("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold normal-case tracking-normal text-amber-800 dark:text-amber-300", className)}>
      Пример
    </span>
  );
}

export function ExampleNotice({ item, className }: { item: { id: string }; className?: string }) {
  if (!isExample(item)) return null;
  return (
    <p role="note" className={cn("flex gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200", className)}>
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" />
      <span><b>Это пример карточки.</b> Имя или школа, цена, рейтинг и отзывы вымышлены, чтобы показать, как работает каталог.</span>
    </p>
  );
}
