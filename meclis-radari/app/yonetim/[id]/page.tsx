import Link from "next/link";
import { notFound } from "next/navigation";
import { dayanakNumaralari, OrijinalMetin } from "@/components/ortak";
import { aiAyari } from "@/lib/ai";
import { db } from "@/lib/db";
import { talimatSuphesi } from "@/lib/denetim";
import { kararGetir, kayitlar } from "@/lib/depo";
import { kisiselVeriBul } from "@/lib/maskele";
import { tarihYaz, zamanYaz } from "@/lib/metin";
import { ORNEK_KARAR_NO } from "@/lib/ornek-karar";
import { yoneticiGerekli } from "@/lib/oturum";
import { BOS_ISLENMIS, DURUM_ADI } from "@/lib/tipler";
import { EkMaskeFormu, GeriCekFormu, MaskeFormu, TaslakFormu } from "../formlar";
import { IncelemeFormu } from "../inceleme";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kararı incele" };

export default async function Sayfa({ params }: PageProps<"/yonetim/[id]">) {
  await yoneticiGerekli();
  const { id } = await params;
  const k = /^\d{1,9}$/.test(id) ? kararGetir(db(), Number(id)) : null;
  if (!k) notFound();
  const metin = k.metin ?? k.hamMetin ?? "";
  const ai = aiAyari();
  const taslak = <TaslakFormu id={k.id} model={ai?.model ?? null} hazir={k.kararNo === ORNEK_KARAR_NO} yeniden={k.durum === "onay_bekliyor"} />;
  return (
    <>
      <Link className="baglanti" href="/yonetim">Tüm kararlar</Link>
      <h1 className="mt-2 text-3xl">Karar {k.kararNo}</h1>
      <p className="mt-1 text-soluk">{tarihYaz(k.tarih)}. Durum: <strong className="text-murekkep">{DURUM_ADI[k.durum]}</strong></p>

      {metin && !metin.includes(k.kararNo) && (
        <p className="mt-4 rounded-md bg-uyari-zemin p-3 text-uyari">Uyarı: {k.kararNo} numarası metinde geçmiyor. Numarayı doğru girdiğinizden emin olun.</p>
      )}
      {talimatSuphesi(metin) && (
        <p className="mt-4 rounded-md bg-uyari-zemin p-3 text-uyari">Uyarı: Metinde yapay zekâya yönelik talimat gibi görünen bir ifade var. Model bunu veri sayar, yine de özeti dikkatle kontrol edin.</p>
      )}

      <div className="mt-6">
        {k.durum === "maske_bekliyor" && <MaskeFormu id={k.id} metin={metin} oneriler={kisiselVeriBul(metin)} />}
        {k.durum === "ozet_bekliyor" && (
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="space-y-6">{taslak}<EkMaskeFormu id={k.id} /></div>
            <section className="kutu">
              <h2 className="mb-3 text-xl">Maskelenmiş metin</h2>
              <OrijinalMetin metin={metin} no={new Map()} onek="m" />
            </section>
          </div>
        )}
        {k.durum === "onay_bekliyor" && (
          <>
            <IncelemeFormu key={JSON.stringify(k.islenmis) + metin.length} id={k.id} metin={metin} ilk={k.islenmis ?? BOS_ISLENMIS} />
            <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">{taslak}<EkMaskeFormu id={k.id} /></div>
          </>
        )}
        {k.durum === "yayinda" && k.islenmis && (
          <section className="kutu">
            <h2 className="text-xl">{k.islenmis.baslik}</h2>
            <p className="mt-2 mb-4"><Link className="baglanti" href={`/karar/${k.id}`}>Yayındaki sayfayı aç</Link></p>
            <OrijinalMetin metin={metin} no={dayanakNumaralari(k.islenmis)} onek="m" />
          </section>
        )}
      </div>

      {k.durum !== "reddedildi" && <GeriCekFormu id={k.id} yayinda={k.durum === "yayinda"} />}

      <section className="mt-8">
        <h2 className="text-xl">Denetim kaydı</h2>
        <ol className="mt-3 space-y-3">
          {kayitlar(db(), k.id).map((g) => (
            <li key={g.id} className="border-l-2 border-cizgi pl-3">
              <strong>{g.eylem}</strong>{g.alan && `: ${g.alan}`}
              <span className="block text-sm text-soluk">{zamanYaz(g.zaman)}, {g.aktor}</span>
              {g.eylem === "Düzeltme" ? (
                <span className="block text-sm">
                  <del className="block text-hata">{g.eski || "(boş)"}</del>
                  <ins className="block text-tamam no-underline">{g.yeni || "(boş)"}</ins>
                </span>
              ) : (
                g.yeni && <span className="block text-sm">{g.yeni}</span>
              )}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
