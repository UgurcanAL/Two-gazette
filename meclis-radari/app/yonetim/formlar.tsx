"use client";
import { useActionState, useMemo, useState } from "react";
import { kisiselVeriBul, MASKE_TURLERI, maskele, TUR_ADI, type Maske, type MaskeTuru } from "@/lib/maskele";
import { ekMaske, geriCek, giris, kararEkle, maskeOnayla, taslakUret, type Sonuc } from "./eylemler";

export function Mesaj({ s }: { s: Sonuc }) {
  return (
    <div aria-live="polite">
      {s.hata && <p className="mt-3 rounded-md bg-hata-zemin p-3 text-hata">{s.hata}</p>}
      {s.tamam && <p className="mt-3 font-semibold text-tamam">{s.tamam}</p>}
    </div>
  );
}

const TurSec = (p: React.ComponentProps<"select">) => (
  <select className="alan" {...p}>
    {(Object.keys(MASKE_TURLERI) as MaskeTuru[]).map((t) => (
      <option key={t} value={t}>{TUR_ADI[t]}</option>
    ))}
  </select>
);

export function GirisFormu() {
  const [s, eylem, bekliyor] = useActionState(giris, {});
  return (
    <form action={eylem} className="kutu mt-6">
      <label className="etiket" htmlFor="parola">Parola</label>
      <input className="alan" id="parola" name="parola" type="password" autoComplete="current-password" required />
      <button className="dugme mt-4 w-full" disabled={bekliyor}>Giriş yap</button>
      <Mesaj s={s} />
    </form>
  );
}

export function YeniFormu() {
  const [s, eylem, bekliyor] = useActionState(kararEkle, {});
  const [d, setD] = useState({ kararNo: "", tarih: "", metin: "" });
  const bagla = (ad: keyof typeof d) => ({
    id: ad,
    name: ad,
    value: d[ad],
    className: "alan",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setD({ ...d, [ad]: e.target.value }),
  });
  return (
    <form action={eylem} className="kutu mt-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="etiket" htmlFor="kararNo">Karar no</label><input {...bagla("kararNo")} placeholder="2026/131" required /></div>
        <div><label className="etiket" htmlFor="tarih">Karar tarihi</label><input {...bagla("tarih")} type="date" required /></div>
      </div>
      <div><label className="etiket" htmlFor="metin">Karar metni</label><textarea {...bagla("metin")} rows={12} /></div>
      <div>
        <label className="etiket" htmlFor="pdf">Ya da metin içeren PDF (en fazla 5 MB)</label>
        <input className="alan" id="pdf" name="pdf" type="file" accept="application/pdf,.pdf" />
        <p className="mt-1 text-sm text-soluk">PDF seçerseniz yukarıdaki metin yerine PDF kullanılır. Taranmış görüntüler okunmaz.</p>
      </div>
      <button className="dugme" disabled={bekliyor}>{bekliyor ? "Ekleniyor…" : "Ekle ve kişisel verileri kontrol et"}</button>
      <Mesaj s={s} />
    </form>
  );
}

export function MaskeFormu({ id, metin, oneriler }: { id: number; metin: string; oneriler: Maske[] }) {
  const [s, eylem, bekliyor] = useActionState(maskeOnayla, {});
  const [liste, setListe] = useState(oneriler.map((m) => ({ ...m, secili: true })));
  const [yeni, setYeni] = useState<Maske>({ ifade: "", tur: "ad" });
  const [kalanOnay, setKalanOnay] = useState(false);
  const [okudum, setOkudum] = useState(false);
  const secili = liste.filter((m) => m.secili).map(({ ifade, tur }) => ({ ifade, tur }));
  const onizleme = useMemo(() => maskele(metin, secili).metin, [metin, secili]);
  const kalan = kisiselVeriBul(onizleme);
  const yeniVar = yeni.ifade.trim().length > 1 && maskele(metin, [yeni]).metin !== metin;
  return (
    <form action={eylem} className="grid items-start gap-6 lg:grid-cols-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="maskeler" value={JSON.stringify(secili)} />
      <section className="kutu">
        <h2 className="text-xl">Kişisel verileri maskele</h2>
        <p className="mt-2 text-soluk">Öneriler eksik veya fazla olabilir. Metni baştan sona okuyun: özel kişilerin adı, adresi ve kimlik bilgisi kalmamalı.</p>
        <ul className="mt-4 divide-y divide-cizgi">
          {liste.map((m, i) => (
            <li key={m.ifade}>
              <label className="flex min-h-11 items-center gap-3 py-2">
                <input type="checkbox" className="size-5 shrink-0 accent-ana" checked={m.secili} onChange={() => setListe(liste.map((x, j) => (j === i ? { ...x, secili: !x.secili } : x)))} />
                <span className="min-w-0 break-words"><strong>{m.ifade}</strong> <span className="text-sm text-soluk">{TUR_ADI[m.tur]}</span></span>
              </label>
            </li>
          ))}
          {!liste.length && <li className="py-2">Otomatik öneri yok. Metni yine de kontrol edin.</li>}
        </ul>
        <fieldset className="mt-4 grid items-end gap-3 border-t border-cizgi pt-4 sm:grid-cols-[1fr_9rem]">
          <div><label className="etiket" htmlFor="yeni-ifade">Başka bir ifade ekle</label><input className="alan" id="yeni-ifade" value={yeni.ifade} onChange={(e) => setYeni({ ...yeni, ifade: e.target.value })} placeholder="Metindeki yazımıyla" /></div>
          <div><label className="etiket" htmlFor="yeni-tur">Tür</label><TurSec id="yeni-tur" value={yeni.tur} onChange={(e) => setYeni({ ...yeni, tur: e.target.value as MaskeTuru })} /></div>
          <button type="button" className="dugme-ikincil sm:col-span-2" disabled={!yeniVar} onClick={() => { setListe([...liste.filter((m) => m.ifade !== yeni.ifade.trim()), { ifade: yeni.ifade.trim(), tur: yeni.tur, secili: true }]); setYeni({ ...yeni, ifade: "" }); }}>Listeye ekle</button>
          {yeni.ifade.trim().length > 1 && !yeniVar && <p className="text-sm text-uyari sm:col-span-2">Bu ifade metinde geçmiyor.</p>}
        </fieldset>
        {kalan.length > 0 && (
          <label className="mt-4 flex gap-3 rounded-md bg-uyari-zemin p-3 text-uyari">
            <input type="checkbox" name="kalanOnay" className="mt-1 size-5 shrink-0 accent-ana" checked={kalanOnay} onChange={(e) => setKalanOnay(e.target.checked)} />
            <span>Maskelenmeyen {kalan.map((k) => `“${k.ifade}”`).join(", ")} özel bir kişiye ait değil.</span>
          </label>
        )}
        <label className="mt-4 flex gap-3">
          <input type="checkbox" className="mt-1 size-5 shrink-0 accent-ana" checked={okudum} onChange={(e) => setOkudum(e.target.checked)} required />
          <span>Yandaki metnin tamamını okudum, maskelenmemiş kişisel veri kalmadı.</span>
        </label>
        <button className="dugme mt-4" disabled={bekliyor}>Maskelemeyi onayla</button>
        <p className="mt-2 text-sm text-soluk">Onaydan sonra maskelenmemiş metin kalıcı olarak silinir.</p>
        <Mesaj s={s} />
      </section>
      <section className="kutu">
        <h2 className="mb-3 text-xl">Yapay zekâya gidecek ve yayımlanacak metin</h2>
        <div className="font-belge leading-[1.75] whitespace-pre-line">
          {onizleme.split(/(\[[A-ZÇĞİÖŞÜ -]+\])/).map((p, i) => (i % 2 ? <mark key={i} className="isaret">{p}</mark> : p))}
        </div>
      </section>
    </form>
  );
}

export function EkMaskeFormu({ id }: { id: number }) {
  const [s, eylem, bekliyor] = useActionState(ekMaske, {});
  return (
    <form action={eylem} className="kutu">
      <h2 className="text-xl">Gözden kaçan kişisel veri mi var?</h2>
      <input type="hidden" name="id" value={id} />
      <div className="mt-3 grid items-end gap-3 sm:grid-cols-[1fr_9rem]">
        <div><label className="etiket" htmlFor="ek-ifade">İfade</label><input className="alan" id="ek-ifade" name="ifade" required minLength={2} /></div>
        <div><label className="etiket" htmlFor="ek-tur">Tür</label><TurSec id="ek-tur" name="tur" /></div>
      </div>
      <button className="dugme-ikincil mt-3" disabled={bekliyor}>Metinde ve özette maskele</button>
      <Mesaj s={s} />
    </form>
  );
}

export function TaslakFormu({ id, model, hazir, yeniden }: { id: number; model: string | null; hazir: boolean; yeniden: boolean }) {
  const [s, eylem, bekliyor] = useActionState(taslakUret, {});
  return (
    <form action={eylem} className="kutu">
      <h2 className="text-xl">{yeniden ? "Taslağı yeniden üret" : "Özet taslağı oluştur"}</h2>
      <input type="hidden" name="id" value={id} />
      <p className="mt-2 text-soluk">
        {model
          ? `Maskelenmiş metin Anthropic API'ye gönderilir (${model}). Taslak siz onaylayana kadar yayımlanmaz.`
          : hazir
            ? "Demo modu: bu örnek karar için önceden hazırlanmış çıktı yüklenir. İçinde bilerek bırakılmış bir dayanak hatası var."
            : "Demo modu: yapay zekâ kapalı. Özeti elle doldurabilirsiniz."}
        {yeniden && " Mevcut taslağın ve kaydedilmemiş düzeltmelerin üzerine yazar."}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {(model || hazir) && (
          <button className={yeniden ? "dugme-ikincil" : "dugme"} name="yontem" value="uret" disabled={bekliyor}>
            {bekliyor ? "Hazırlanıyor…" : model ? "Yapay zekâ ile özetle" : "Hazır örneği yükle"}
          </button>
        )}
        {!yeniden && <button className={model || hazir ? "dugme-ikincil" : "dugme"} name="yontem" value="elle" disabled={bekliyor}>Elle doldur</button>}
      </div>
      <Mesaj s={s} />
    </form>
  );
}

export function GeriCekFormu({ id, yayinda }: { id: number; yayinda: boolean }) {
  const [s, eylem, bekliyor] = useActionState(geriCek, {});
  return (
    <details className="mt-6">
      <summary className="baglanti py-2">{yayinda ? "Yayından kaldır" : "Kararı reddet"}</summary>
      <form action={eylem} className="kutu mt-2 max-w-xl">
        <input type="hidden" name="id" value={id} />
        <label className="etiket" htmlFor="gerekce">Gerekçe (kişisel veri yazmayın)</label>
        <input className="alan" id="gerekce" name="gerekce" required maxLength={300} />
        <button className="dugme mt-3" name="islem" value={yayinda ? "kaldir" : "reddet"} disabled={bekliyor}>{yayinda ? "Yayından kaldır" : "Reddet"}</button>
        <Mesaj s={s} />
      </form>
    </details>
  );
}
