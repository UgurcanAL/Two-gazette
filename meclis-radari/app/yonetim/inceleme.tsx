"use client";
import { useActionState, useId, useMemo, useState } from "react";
import { dayanakNumaralari, OrijinalMetin } from "@/components/ortak";
import { dayanakGecerli, denetle, hatalar } from "@/lib/denetim";
import { KONU_ADI, KONULAR, type Islenmis, type Konu } from "@/lib/tipler";
import { incele } from "./eylemler";
import { Mesaj } from "./formlar";

const cumleler = (m: string) => [...new Set(m.split(/\n+|(?<=[.!?])\s+(?=[\p{Lu}[])/u).filter((c) => c.length > 20))];

function Dayanakli(p: {
  ad: string;
  deger: string;
  dayanak: string;
  metin: string;
  kisa?: boolean;
  degis: (deger: string, dayanak: string) => void;
  sil?: () => void;
}) {
  const id = useId();
  const gecerli = dayanakGecerli(p.metin, p.dayanak);
  return (
    <fieldset className="border-t border-cizgi pt-4">
      <div className="flex items-center justify-between gap-3">
        <label className="etiket" htmlFor={`${id}-d`}>{p.ad}</label>
        {p.sil && <button type="button" className="baglanti min-h-11 cursor-pointer text-sm" onClick={p.sil}>Kaldır<span className="sr-only">: {p.ad}</span></button>}
      </div>
      {p.kisa ? (
        <input id={`${id}-d`} className="alan" value={p.deger} onChange={(e) => p.degis(e.target.value, p.dayanak)} />
      ) : (
        <textarea id={`${id}-d`} className="alan" rows={2} value={p.deger} onChange={(e) => p.degis(e.target.value, p.dayanak)} />
      )}
      <label className="etiket mt-2" htmlFor={`${id}-k`}>
        Dayanak <span className={gecerli ? "text-tamam" : "text-hata"}>{gecerli ? "✓ metinde birebir geçiyor" : "✕ metinde birebir geçmiyor"}</span>
      </label>
      <textarea id={`${id}-k`} className="alan font-belge text-[0.95rem]!" rows={3} value={p.dayanak} onChange={(e) => p.degis(p.deger, e.target.value)} />
      <select aria-label={`${p.ad} için dayanağı metinden seç`} className="alan mt-2 text-sm!" value="" onChange={(e) => p.degis(p.deger, e.target.value)}>
        <option value="">Dayanağı metinden seç…</option>
        {cumleler(p.metin).map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </fieldset>
  );
}

export function IncelemeFormu({ id, metin, ilk }: { id: number; metin: string; ilk: Islenmis }) {
  const [s, eylem, bekliyor] = useActionState(incele, {});
  const [v, setV] = useState(ilk);
  const [karsilastirdi, setKarsilastirdi] = useState(false);
  const bulgular = useMemo(() => denetle(metin, v), [metin, v]);
  const hataVar = hatalar(bulgular).length > 0;
  const yaz = (p: Partial<Islenmis>) => setV({ ...v, ...p });
  const degistir = <T,>(d: T[], i: number, x: T) => d.map((e, j) => (j === i ? x : e));

  return (
    <form action={eylem} className="grid items-start gap-6 lg:grid-cols-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="veri" value={JSON.stringify(v)} />
      <section className="kutu lg:sticky lg:top-4 lg:order-2 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto">
        <h2 className="mb-3 text-xl">Orijinal metin (maskelenmiş)</h2>
        <OrijinalMetin metin={metin} no={dayanakNumaralari(v)} onek="i" />
      </section>
      <section className="kutu space-y-5">
        <h2 className="text-xl">Taslağı kontrol et</h2>
        <div><label className="etiket" htmlFor="baslik">Başlık</label><input id="baslik" className="alan" value={v.baslik} onChange={(e) => yaz({ baslik: e.target.value })} /></div>
        <div>
          <label className="etiket" htmlFor="konu">Konu</label>
          <select id="konu" className="alan" value={v.konu} onChange={(e) => yaz({ konu: e.target.value as Konu })}>
            {KONULAR.map((k) => <option key={k} value={k}>{KONU_ADI[k]}</option>)}
          </select>
        </div>
        {v.ozet.map((o, i) => (
          <Dayanakli key={i} ad={`Özet ${i + 1}`} deger={o.cumle} dayanak={o.dayanak} metin={metin}
            degis={(cumle, dayanak) => yaz({ ozet: degistir(v.ozet, i, { cumle, dayanak }) })}
            sil={v.ozet.length > 3 ? () => yaz({ ozet: v.ozet.filter((_, j) => j !== i) }) : undefined} />
        ))}
        {v.ozet.length < 3 && <button type="button" className="dugme-ikincil" onClick={() => yaz({ ozet: [...v.ozet, { cumle: "", dayanak: "" }] })}>Özet cümlesi ekle</button>}
        {v.etki.map((o, i) => (
          <Dayanakli key={i} ad={`Etki ${i + 1}`} deger={o.aciklama} dayanak={o.dayanak} metin={metin}
            degis={(aciklama, dayanak) => yaz({ etki: degistir(v.etki, i, { aciklama, dayanak }) })}
            sil={() => yaz({ etki: v.etki.filter((_, j) => j !== i) })} />
        ))}
        {v.mahalleler.map((o, i) => (
          <Dayanakli key={i} kisa ad={`Mahalle ${i + 1}`} deger={o.ad} dayanak={o.dayanak} metin={metin}
            degis={(ad, dayanak) => yaz({ mahalleler: degistir(v.mahalleler, i, { ad, dayanak }) })}
            sil={() => yaz({ mahalleler: v.mahalleler.filter((_, j) => j !== i) })} />
        ))}
        {v.butce && <Dayanakli kisa ad="Bütçe" deger={v.butce.tutar} dayanak={v.butce.dayanak} metin={metin} degis={(tutar, dayanak) => yaz({ butce: { tutar, dayanak } })} sil={() => yaz({ butce: null })} />}
        {v.oylama && <Dayanakli kisa ad="Oylama" deger={v.oylama.sonuc} dayanak={v.oylama.dayanak} metin={metin} degis={(sonuc, dayanak) => yaz({ oylama: { sonuc, dayanak } })} sil={() => yaz({ oylama: null })} />}
        <div className="flex flex-wrap gap-2 border-t border-cizgi pt-4">
          <button type="button" className="dugme-ikincil" onClick={() => yaz({ etki: [...v.etki, { aciklama: "", dayanak: "" }] })}>Etki ekle</button>
          <button type="button" className="dugme-ikincil" onClick={() => yaz({ mahalleler: [...v.mahalleler, { ad: "", dayanak: "" }] })}>Mahalle ekle</button>
          {!v.butce && <button type="button" className="dugme-ikincil" onClick={() => yaz({ butce: { tutar: "", dayanak: "" } })}>Bütçe ekle</button>}
          {!v.oylama && <button type="button" className="dugme-ikincil" onClick={() => yaz({ oylama: { sonuc: "", dayanak: "" } })}>Oylama ekle</button>}
        </div>
        <p className="text-sm text-soluk">Eklenmeyen mahalle, bütçe ve oylama alanları “Belirtilmemiş” görünür.</p>

        <div className="border-t border-cizgi pt-4">
          <h3 className="text-lg">Dayanak denetimi</h3>
          <div aria-live="polite">
            {bulgular.length === 0 ? (
              <p className="mt-2 font-semibold text-tamam">✓ Tüm dayanaklar metinde birebir geçiyor.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {bulgular.map((b, i) => (
                  <li key={i} className={`rounded-md p-3 ${b.duzey === "hata" ? "bg-hata-zemin text-hata" : "bg-uyari-zemin text-uyari"}`}>
                    <strong>{b.duzey === "hata" ? "Hata" : "Uyarı"}, {b.alan}:</strong> {b.mesaj}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <label className="mt-4 flex gap-3">
            <input type="checkbox" name="karsilastirdi" className="mt-1 size-5 shrink-0 accent-ana" checked={karsilastirdi} onChange={(e) => setKarsilastirdi(e.target.checked)} />
            <span>Özeti orijinal metinle karşılaştırdım. Anlamı doğru, dili tarafsız, kişisel veri içermiyor.</span>
          </label>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="dugme disabled:cursor-not-allowed" name="islem" value="yayimla" disabled={bekliyor || hataVar || !karsilastirdi}>Onayla ve yayımla</button>
            <button className="dugme-ikincil" name="islem" value="kaydet" disabled={bekliyor}>Düzeltmeyi kaydet</button>
          </div>
          {hataVar && <p className="mt-2 text-sm text-hata">Yayımlamak için önce hataları düzeltin.</p>}
          <Mesaj s={s} />
        </div>
      </section>
    </form>
  );
}
