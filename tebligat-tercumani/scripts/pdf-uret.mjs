// Örnek belgelerin PDF'lerini public/ornekler içine üretir.
// Playwright proje bağımlılığı değildir; yalnızca örnekler değişince gerekir:
//   npx playwright install chromium && node scripts/pdf-uret.mjs
import { createRequire } from "node:module";
import { ORNEKLER } from "../src/lib/ornekler.ts";

const { chromium } = createRequire(import.meta.url)("playwright");
const kacis = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage();
for (const o of ORNEKLER) {
  await sayfa.setContent(
    `<html lang="tr"><title>KURGUSAL - ${o.ad}</title><body style="font:15px/1.7 sans-serif;white-space:pre-wrap">${kacis(o.metin)}</body></html>`,
  );
  await sayfa.pdf({
    path: new URL(`../public/ornekler/${o.id}.pdf`, import.meta.url).pathname,
    format: "A4",
    margin: { top: "25mm", bottom: "25mm", left: "22mm", right: "22mm" },
  });
}
await tarayici.close();
