import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

const yol = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** Betik ve stili HTML'nin içine koyar: artifact tek belge olarak yayımlanır. */
const tekDosya: Plugin = {
  name: "tek-dosya",
  enforce: "post",
  generateBundle: {
    // Vite'nin kendi yer tutucularını doldurmasından sonra çalışmalı.
    order: "post",
    handler(_, paket) {
      const html = paket["index.html"];
      if (html?.type !== "asset") throw new Error("index.html üretilmedi");
      let betik = "";
      let stil = "";
      for (const [ad, d] of Object.entries(paket)) {
        if (d.type === "chunk") betik += d.code;
        else if (ad.endsWith(".css")) stil += d.source;
        else continue;
        delete paket[ad];
      }
      const temiz = String(html.source)
        .replace(/<script type="module"[^>]*><\/script>/, "")
        .replace(/<link rel="stylesheet"[^>]*>/, "");
      // İşlevle değiştirilir; aksi hâlde koddaki "$&" gibi diziler yorumlanırdı.
      html.source = temiz
        .replace("</head>", () => `<style>${stil}</style></head>`)
        .replace("</body>", () => `<script type="module">${betik.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--")}</script></body>`);
    },
  },
};

export default defineConfig({
  root: yol("."),
  base: "./",
  resolve: { alias: { "@": yol("../src"), "server-only": yol("../tests/bos.ts") } },
  plugins: [tekDosya],
  build: {
    outDir: yol("./dist"),
    emptyOutDir: true,
    assetsInlineLimit: 10_000_000,
    chunkSizeWarningLimit: 5000,
    modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
