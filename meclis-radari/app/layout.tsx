import "@fontsource-variable/source-sans-3/wght.css";
import "@fontsource-variable/source-serif-4/wght.css";
import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { default: "Meclis Radarı", template: "%s · Meclis Radarı" },
  description: "Kurgusal Örnekşehir Belediyesi'nin meclis kararları, sade Türkçeyle. Üniversite dersi projesi.",
  robots: { index: false },
};

const MENU = [
  ["/", "Kararlar"],
  ["/sor", "Kararlara sor"],
  ["/pano", "Pano"],
  ["/hakkinda", "Nasıl çalışır?"],
];

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr">
      <body className="flex min-h-dvh flex-col">
        <a href="#icerik" className="sr-only focus:not-sr-only focus:bg-kagit focus:p-3">
          İçeriğe geç
        </a>
        <p className="bg-isaret px-4 py-2 text-center text-sm font-semibold">
          Kurgusal veri: Örnekşehir Belediyesi gerçek değildir. Bu bir üniversite dersi projesidir, resmî belediye uygulaması değildir.
        </p>
        <header className="bg-ana text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 px-4 pt-3 sm:pb-3">
            <Link href="/" className="py-1 text-xl font-extrabold tracking-tight outline-white">
              Meclis Radarı
            </Link>
            <nav aria-label="Ana menü" className="-mx-2 flex w-[calc(100%+1rem)] overflow-x-auto sm:w-auto">
              {MENU.map(([yol, ad]) => (
                <Link key={yol} href={yol} className="px-2 py-3 whitespace-nowrap underline-offset-4 -outline-offset-2 outline-white hover:underline sm:px-3">
                  {ad}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main id="icerik" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="border-t border-cizgi bg-kagit">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-8 gap-y-2 px-4 py-6 text-sm text-soluk">
            <p>Özetler bilgilendirme amaçlıdır. Esas olan kararın orijinal metnidir.</p>
            <Link className="baglanti" href="/yonetim">
              Yönetim
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
