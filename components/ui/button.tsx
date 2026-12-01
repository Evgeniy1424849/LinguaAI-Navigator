import * as React from "react";
import { cn } from "@/lib/utils";

const variants = {
  default: "bg-primary text-primary-foreground hover:opacity-90 shadow-[0_8px_24px_-10px_hsl(var(--primary)/.7)]",
  outline: "border bg-card/60 hover:bg-muted backdrop-blur",
  ghost: "hover:bg-muted",
  gradient: "text-white bg-[linear-gradient(110deg,hsl(var(--primary)),hsl(var(--accent)))] hover:brightness-110 shadow-[0_10px_30px_-12px_hsl(var(--accent)/.8)]",
  destructive: "bg-red-500 text-white hover:bg-red-600",
} as const;
const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-12 px-6 text-base", icon: "h-10 w-10" } as const;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all active:scale-[.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
        variants[variant], sizes[size], className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
