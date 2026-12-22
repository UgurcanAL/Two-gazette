"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { sorEylemi } from "./eylem";

const ORNEKLER = ["Yenidere'ye otobüs var mı?", "Bisiklet yolu için ne kadar bütçe ayrıldı?", "Metro ne zaman gelecek?"];

export function SorFormu() {
  const [durum, eylem, bekliyor] = useActionState(sorEylemi, { soru: "" });
  const [soru, setSoru] = useState("");
  const y = durum.yanit;
  return (
    <>
      <form action={eylem} className="mt-6 flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="etiket" htmlFor="soru">Sorunuz</label>
          <input className="alan" id="soru" name="soru" value={soru} onChange={(e) => setSoru(e.target.value)} maxLength={300} required autoComplete="off" aria-describedby="soru-not" />
        </div>
        <button className="dugme" disabled={bekliyor}>{bekliyor ? "Kararlara bakılıyor…" : "Sor"}</button>
      </form>
      <p id="soru-not" className="mt-2 text-sm text-soluk">Sorunuza ad, adres veya kimlik numarası yazmayın.</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-soluk">Deneyin:</span>
        {ORNEKLER.map((o) => (
          <button key={o} type="button" onClick={() => setSoru(o)} className="min-h-11 cursor-pointer rounded-md border border-cizgi bg-kagit px-3 py-1.5 text-left text-sm hover:border-ana">{o}</button>
        ))}
      </div>
      <div aria-live="polite" className="mt-8 max-w-3xl" aria-busy={bekliyor}>
        {!bekliyor && durum.hata && <p className="rounded-md bg-hata-zemin p-4 text-hata">{durum.hata}</p>}
        {!bekliyor && y && (
          <section className="kutu">
            <h2 className="text-lg text-soluk">{durum.soru}</h2>
            {y.bulundu ? (
              <>
                <ul className="mt-4 space-y-6">
                  {y.parcalar.map((p, i) => (
                    <li key={i}>
                      <p className="text-lg">{p.cumle}</p>
                      <p className="mt-1 border-l-4 border-isaret pl-3 font-belge text-[0.95rem] text-soluk">“{p.dayanak}”</p>
                      <p className="mt-1 text-sm">
                        Kaynak: <Link className="baglanti" href={`/karar/${p.kararId}`}>Karar {p.kararNo}, {p.baslik}</Link>
                      </p>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 border-t border-cizgi pt-3 text-sm text-soluk">
                  {y.yontem === "yapay_zeka"
                    ? "Yanıtı yapay zekâ yazdı. Alıntıların kararlarda birebir geçtiği kodla denetlendi; yine de kaynağı okuyun."
                    : "Demo modu: Yanıt, onaylı özetlerden anahtar kelimeyle seçildi. Sorunuza tam karşılık gelmeyebilir."}
                </p>
              </>
            ) : (
              <p className="mt-3 text-lg font-semibold">{y.mesaj}</p>
            )}
          </section>
        )}
      </div>
    </>
  );
}
