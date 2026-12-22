import { Uygulama } from "@/components/Uygulama";
import { demoModuMu } from "@/lib/claude";

// Demo/canlı ayrımı derleme anında değil, sunucu çalışırken .env'den okunur.
export const dynamic = "force-dynamic";

export default function Sayfa() {
  const demo = demoModuMu();
  return (
    <>
      <a
        href="#icerik"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:bg-white focus:p-3"
      >
        İçeriğe geç
      </a>
      <p className="bg-murekkep px-4 py-3 text-center font-bold text-white">
        Bu resmî bir hizmet değildir. Üniversite dersi projesidir, hukuki tavsiye vermez.
      </p>
      <header className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-6">
        <h1 className="text-3xl font-extrabold leading-tight">Tebligat Tercümanı</h1>
        {demo && (
          <span className="rounded-md bg-isaret px-3 py-1 font-extrabold ring-2 ring-murekkep">Demo</span>
        )}
      </header>
      <main id="icerik" tabIndex={-1} className="mx-auto max-w-3xl px-4 pb-16 focus:outline-none">
        <Uygulama demo={demo} />
      </main>
      <footer className="border-t-2 border-cizgi px-4 py-6">
        <p className="mx-auto max-w-3xl">
          Hiçbir kamu kurumuyla bağlantısı yoktur. Açıklamalar hatalı olabilir; işlem yapmadan önce
          yazıyı gönderen kurumdan bilgi alın.
        </p>
      </footer>
    </>
  );
}
