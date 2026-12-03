import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { ThemeProvider as NextThemes } from "next-themes";
import { HomeClient } from "@/components/home-client";
import AdminPage from "@/app/admin/page";
import { PageShell } from "@/components/page-shell";
import { SupportPage } from "@/components/pages/support-page";
import { PartnersPage } from "@/components/pages/partners-page";
import { LegalPage } from "@/components/pages/legal-page";

const PAGES: Record<string, () => JSX.Element> = {
  "#support": () => <PageShell><SupportPage /></PageShell>,
  "#partners": () => <PageShell><PartnersPage /></PageShell>,
  "#privacy": () => <PageShell><LegalPage doc="privacy" /></PageShell>,
  "#terms": () => <PageShell><LegalPage doc="terms" /></PageShell>,
};
import { installMockApi } from "./mock-api";

const items = installMockApi();

// Static demo has no server routes: map site links onto hash routes (#admin, #support, …).
document.addEventListener("click", (e) => {
  const a = (e.target as HTMLElement).closest("a");
  const href = a?.getAttribute("href");
  if (!href || !href.startsWith("/")) return;
  e.preventDefault();
  if (href === "/#catalog") {
    location.hash = "";
    setTimeout(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }), 80);
    return;
  }
  location.hash = href === "/" ? "" : href.slice(1);
  scrollTo(0, 0);
}, true);

function App() {
  const [route, setRoute] = useState(location.hash);
  useEffect(() => {
    const on = () => setRoute(location.hash);
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem>
      {route === "#admin" ? <AdminPage /> : PAGES[route] ? PAGES[route]() : <HomeClient items={items} />}
    </NextThemes>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
