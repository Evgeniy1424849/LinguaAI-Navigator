import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { ThemeProvider as NextThemes } from "next-themes";
import { HomeClient } from "@/components/home-client";
import AdminPage from "@/app/admin/page";
import { installMockApi } from "./mock-api";

const items = installMockApi();

// Static demo has no server routes: map "/" and "/admin" links onto #home / #admin.
document.addEventListener("click", (e) => {
  const a = (e.target as HTMLElement).closest("a");
  const href = a?.getAttribute("href");
  if (href === "/" || href === "/admin") { e.preventDefault(); location.hash = href === "/" ? "" : "admin"; scrollTo(0, 0); }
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
      {route === "#admin" ? <AdminPage /> : <HomeClient items={items} />}
    </NextThemes>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
