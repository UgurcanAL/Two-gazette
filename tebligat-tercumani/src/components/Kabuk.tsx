import type { ReactNode } from "react";

/** Her sayfada görünen uyarı, başlık ve alt bilgi. */
export function Kabuk({ demo, children }: { demo: boolean; children: ReactNode }) {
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
        {children}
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
