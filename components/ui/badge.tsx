import { cn } from "@/lib/utils";
export function Badge({ className, ...p }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full border bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground", className)} {...p} />;
}
