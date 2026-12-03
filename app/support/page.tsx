import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { SupportPage } from "@/components/pages/support-page";
import { FAQ } from "@/lib/support";

export const metadata: Metadata = {
  title: "Центр помощи и поддержка",
  description: "Ответы на частые вопросы о записи, оплате и данных, ИИ-ассистент 24/7 и связь с оператором.",
  alternates: { canonical: "/support" },
};

export default function Page() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <PageShell><SupportPage /></PageShell>
    </>
  );
}
