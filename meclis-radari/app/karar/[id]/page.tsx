import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bilgiler, Dayanak, dayanakNumaralari, KararUst, OrijinalMetin } from "@/components/ortak";
import { db } from "@/lib/db";
import { kayitlar, yayindakiKarar } from "@/lib/depo";
import { zamanYaz } from "@/lib/metin";

export const dynamic = "force-dynamic";

async function getir(params: Promise<{ id: string }>) {
  const { id } = await params;
  return /^\d{1,9}$/.test(id) ? yayindakiKarar(db(), Number(id)) : null;
}

export async function generateMetadata({ params }: PageProps<"/karar/[id]">): Promise<Metadata> {
  return { title: (await getir(params))?.islenmis.baslik ?? "Karar bulunamadı" };
}

export default async function Sayfa({ params }: PageProps<"/karar/[id]">) {
  const k = await getir(params);
  if (!k) notFound();
  const v = k.islenmis;
  const no = dayanakNumaralari(v);
  const gecmis = kayitlar(db(), k.id);
  const ek = [
    ...v.mahalleler.map((m) => [`Mahalle: ${m.ad}`, m.dayanak]),
    ...(v.butce ? [["Bütçe", v.butce.dayanak]] : []),
    ...(v.oylama ? [["Oylama", v.oylama.dayanak]] : []),
  ];
  return (
    <article>
      <KararUst k={k} />
      <h1 className="mt-1 max-w-[24ch] text-3xl sm:text-4xl">{v.baslik}</h1>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="kutu">
            <h2 className="text-xl">Kısaca</h2>
            <ol className="mt-3 space-y-4">
              {v.ozet.map((o, i) => (
                <li key={i}>
                  {o.cumle}
                  <Dayanak metin={o.dayanak} no={no.get(o.dayanak)!} onek="d" />
                </li>
              ))}
            </ol>
          </section>
          <section className="kutu">
            <h2 className="text-xl">Beni nasıl etkiler?</h2>
            {v.etki.length ? (
              <ul className="mt-3 space-y-4">
                {v.etki.map((e, i) => (
                  <li key={i}>
                    {e.aciklama}
                    <Dayanak metin={e.dayanak} no={no.get(e.dayanak)!} onek="d" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3">Belirtilmemiş. Karar metni vatandaşa doğrudan etkisini yazmıyor.</p>
            )}
            <p className="mt-4 text-sm text-soluk">Bu bölüm yalnızca karar metnine dayanır. Hukuki tavsiye değildir.</p>
          </section>
          <section className="kutu">
            <h2 className="mb-3 text-xl">Bilgiler</h2>
            <Bilgiler v={v} />
            {ek.length > 0 && (
              <details className="mt-3">
                <summary className="baglanti py-2">Bu bilgilerin dayanakları</summary>
                <ul className="mt-2 space-y-3">
                  {ek.map(([ad, d]) => (
                    <li key={ad}>
                      <strong>{ad}</strong>
                      <Dayanak metin={d} no={no.get(d)!} onek="d" />
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        </div>
        <section className="kutu lg:sticky lg:top-4">
          <h2 className="text-xl">Orijinal metin</h2>
          <p className="mt-1 mb-4 text-sm text-soluk">
            Sarı cümleler özetin dayanaklarıdır. Kişisel veriler varsa [AD SOYAD] gibi etiketlerle gizlenir.
          </p>
          <OrijinalMetin metin={k.metin} no={no} onek="d" />
        </section>
      </div>
      <section className="mt-8">
        <h2 className="text-xl">Bu özet nasıl hazırlandı?</h2>
        <p className="mt-2">
          {k.kaynak === "ornek"
            ? "Bu, demo için önceden hazırlanmış kurgusal bir örnektir."
            : k.kaynak === "elle"
              ? "Özeti yönetici elle yazdı ve onayladı."
              : `Taslağı yapay zekâ (${k.kaynak}) yazdı, yönetici onayladı.`}{" "}
          Dayanakların metinde birebir geçtiği kodla denetlendi.
        </p>
        <ul className="mt-3 space-y-1 text-sm text-soluk">
          {gecmis.map((g) => (
            <li key={g.id}>
              {zamanYaz(g.zaman)}: {g.eylem}
              {g.eylem === "Düzeltme" && ` (${g.alan})`}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
