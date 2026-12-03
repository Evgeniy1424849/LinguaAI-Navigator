import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { PartnersPage } from "@/components/pages/partners-page";

export const metadata: Metadata = {
  title: "Для школ и репетиторов — размещение в каталоге",
  description: "Разместите онлайн-школу, разговорный клуб или профиль репетитора в LinguaAI Navigator и получайте заявки от мотивированных учеников.",
  alternates: { canonical: "/partners" },
};

export default function Page() {
  return <PageShell><PartnersPage /></PageShell>;
}
