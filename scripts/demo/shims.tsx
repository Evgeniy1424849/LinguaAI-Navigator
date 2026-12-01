// Replacements for Next.js-only modules so components run as a plain static bundle.
import { Suspense, lazy, type ComponentType } from "react";

export default function Link({ href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={href} {...props} />;
}

export function dynamic<P extends object>(loader: () => Promise<{ default: ComponentType<P> }>, opts?: { loading?: () => JSX.Element; ssr?: boolean }) {
  const Lazy = lazy(loader);
  return function Dynamic(props: P) {
    return <Suspense fallback={opts?.loading ? opts.loading() : null}><Lazy {...(props as any)} /></Suspense>;
  };
}
