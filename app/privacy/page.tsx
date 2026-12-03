import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { LegalPage } from "@/components/pages/legal-page";

export const metadata: Metadata = { title: "Политика конфиденциальности", alternates: { canonical: "/privacy" } };

export default function Page() {
  return <PageShell><LegalPage doc="privacy" /></PageShell>;
}
