import Link from "next/link";
import { db } from "@/lib/db";
import { yayindakiKararlar } from "@/lib/depo";
import { konuSayimi, mahalleSayimi, type Sayim } from "@/lib/filtre";
import { KONU_ADI, type Konu } from "@/lib/tipler";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pano" };

function Cubuklar({ baslik, not, veri, ad, yol }: { baslik: string; not: string; veri: Sayim[]; ad: (a: string) => string; yol: string }) {
  const enCok = Math.max(1, ...veri.map((v) => v.sayi));
  return (
    <section className="kutu">
      <h2 className="text-xl">{baslik}</h2>
      <p className="mt-1 text-sm text-soluk">{not}</p>
      <ul className="mt-4">
        {veri.map((v) => (
          <li key={v.anahtar}>
            <Link
              href={`/?${yol}=${encodeURIComponent(v.anahtar)}`}
              aria-label={`${ad(v.anahtar)}: ${v.sayi} karar, listeyi aç`}
              className="group -mx-2 grid min-h-11 grid-cols-[7.5rem_1fr] items-center gap-3 rounded px-2 hover:bg-zemin"
            >
              <span className="group-hover:underline">{ad(v.anahtar)}</span>
              <span className="flex items-center gap-2 border-l border-cizgi">
                <span className="h-4 rounded-r bg-ana" style={{ width: `calc((100% - 2rem) * ${v.sayi / enCok})` }} />
                <span className="font-semibold tabular-nums">{v.sayi}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Sayfa() {
  const k = yayindakiKararlar(db());
  const mahallesiz = k.filter((x) => !x.islenmis.mahalleler.length).length;
  return (
    <>
      <h1 className="text-3xl sm:text-4xl">Pano</h1>
      <p className="mt-2 text-soluk">Yayımlanan {k.length} kararın dağılımı. Kararları görmek için bir satıra dokunun.</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <Cubuklar baslik="Konulara göre karar sayısı" not="Her karar tek bir konuda sayılır." veri={konuSayimi(k)} ad={(a) => KONU_ADI[a as Konu]} yol="konu" />
        <Cubuklar
          baslik="Mahallelere göre karar sayısı"
          not={`Bir karar birden çok mahallede sayılabilir. ${mahallesiz} kararda mahalle belirtilmemiş.`}
          veri={mahalleSayimi(k)}
          ad={(a) => a}
          yol="mahalle"
        />
      </div>
    </>
  );
}
