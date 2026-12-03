"use client";
import { SiteHeader } from "./site-header";
import { Footer } from "./footer";
import { Assistant } from "./assistant-standalone";

/** Layout for content pages (support, partners, legal): header, mesh background, footer, assistant. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="relative">
        <div className="mesh-bg pointer-events-none absolute inset-x-0 top-0 h-[28rem]" />
        <div className="relative">{children}</div>
      </main>
      <Footer />
      <Assistant />
    </>
  );
}
