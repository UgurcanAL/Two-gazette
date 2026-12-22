import Link from "next/link";
import { KararKarti } from "@/components/ortak";
import { db } from "@/lib/db";
import { yayindakiKararlar } from "@/lib/depo";
import { filtrele, konuMu, mahalleListesi } from "@/lib/filtre";
import { KONU_ADI, KONULAR } from "@/lib/tipler";

export const dynamic = "force-dynamic";
const tek = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Sayfa({ searchParams }: PageProps<"/">) {
  const p = await searchParams;
  const f = { q: tek(p.q).slice(0, 200), konu: tek(p.konu), mahalle: tek(p.mahalle) };
  const tum = yayindakiKararlar(db());
  const sonuc = filtrele(tum, f);
  const suzulu = Boolean(f.q || konuMu(f.konu) || f.mahalle);

  return (
    <>
      <h1 className="text-3xl sm:text-4xl">Meclis ne karar verdi?</h1>
      <p className="mt-2 max-w-[62ch] text-soluk">
        Örnekşehir meclis kararlarını sade Türkçeyle okuyun. Her özet cümlesinin yanında kararın kendi metni durur.
      </p>
      <form key={JSON.stringify(f)} className="mt-6 grid grid-cols-2 items-end gap-3 lg:grid-cols-[2fr_1fr_1fr_auto]" role="search">
        <div className="col-span-2 lg:col-span-1">
          <label className="etiket" htmlFor="q">Kararlarda ara</label>
          <input className="alan" id="q" name="q" type="search" defaultValue={f.q} placeholder="Örneğin: otobüs, park, 2026/41" />
        </div>
        <div>
          <label className="etiket" htmlFor="konu">Konu</label>
          <select className="alan" id="konu" name="konu" defaultValue={konuMu(f.konu) ? f.konu : ""}>
            <option value="">Tüm konular</option>
            {KONULAR.map((k) => (
              <option key={k} value={k}>{KONU_ADI[k]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="etiket" htmlFor="mahalle">Mahalle</label>
          <select className="alan" id="mahalle" name="mahalle" defaultValue={f.mahalle}>
            <option value="">Tüm mahalleler</option>
            {mahalleListesi(tum).map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <button className="dugme col-span-2 lg:col-span-1">Kararları göster</button>
      </form>
      <p className="mt-6 mb-3 flex flex-wrap gap-x-4 font-semibold" role="status">
        {suzulu ? `${sonuc.length} karar bulundu` : `${sonuc.length} karar, en yeniden eskiye`}
        {suzulu && <Link className="baglanti" href="/">Filtreleri temizle</Link>}
      </p>
      {sonuc.length ? (
        <div className="space-y-4">{sonuc.map((k) => <KararKarti key={k.id} k={k} />)}</div>
      ) : (
        <p className="kutu">Bu aramaya uyan karar yok. Daha kısa bir sözcük deneyin veya filtreleri temizleyin.</p>
      )}
    </>
  );
}
