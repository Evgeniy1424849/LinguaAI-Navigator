// Builds a static, server-free demo into demo-dist/ (AI runs on the built-in local engine).
import { build } from "esbuild";
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const out = path.join(root, "demo-dist");
mkdirSync(out, { recursive: true });
const shim = path.join(root, "scripts/demo/shims.tsx");

await build({
  entryPoints: [path.join(root, "scripts/demo/entry.tsx")],
  bundle: true, minify: true, charset: "ascii", format: "iife", target: "es2020", jsx: "automatic",
  outfile: path.join(out, "app.js"),
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_DEMO": '"1"',
    ...Object.fromEntries(["COMPANY_NAME", "SUPPORT_EMAIL", "SUPPORT_TELEGRAM", "SUPPORT_WHATSAPP"].map((k) => [`process.env.NEXT_PUBLIC_${k}`, JSON.stringify(process.env[`NEXT_PUBLIC_${k}`] || "")])) },
  alias: { "@": root, "next/link": shim, "next/navigation": path.join(root, "scripts/demo/navigation.ts") },
  plugins: [{
    name: "next-dynamic",
    setup(b) {
      b.onResolve({ filter: /^next\/dynamic$/ }, () => ({ path: "next-dynamic", namespace: "shim" }));
      b.onLoad({ filter: /.*/, namespace: "shim" }, () => ({ contents: `export { dynamic as default } from ${JSON.stringify(shim)};`, resolveDir: root, loader: "ts" }));
    },
  }],
  logLevel: "warning",
});

execSync(`npx tailwindcss -i app/globals.css -o demo-dist/app.css --minify`, { cwd: root, stdio: "inherit" });

writeFileSync(path.join(out, "index.html"), `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>LinguaAI Navigator</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Unbounded:wght@500;600;700&display=swap">
<link rel="stylesheet" href="app.css">
<div id="root"><div style="min-height:100vh;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif;color:#64748b">Загрузка LinguaAI Navigator…</div></div>
<script src="app.js"></script>
`);
console.log("demo built →", out);
