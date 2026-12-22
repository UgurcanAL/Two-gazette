"use client";
import { useId, useState, type ReactNode } from "react";
import type { Sonuc, SureOgesi } from "@/lib/sema";
import type { Birim } from "@/lib/sayi";
import { bugunIso, sonTarihHesapla, tarihiYaz } from "@/lib/tarih";
import { useSes } from "./useSes";

const BIRIM_ADI: Record<Birim, string> = {
  gun: "gün", is_gunu: "iş günü", hafta: "hafta", ay: "ay", yil: "yıl",
};
const DURUM_METNI = {
  bulundu: "",
  belirtilmemis: "Belgede belirtilmemiş",
  dogrulanamadi: "Bulunan bilgi belgeyle doğrulanamadığı için gösterilmiyor. Belgenin aslına bakın.",
};

type Ses = ReturnType<typeof useSes>;

function Bolum({ id, baslik, okunacak, ses, children }: {
  id: string; baslik: string; okunacak?: string; ses: Ses; children: ReactNode;
}) {
  const okunuyor = ses.okunan === id;
  return (
    <section aria-labelledby={id} className="mt-10">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 id={id} className="text-2xl font-bold">{baslik}</h3>
        {okunacak && (
          <button
            type="button"
            className="dugme yazdirma"
            aria-label={`${okunuyor ? "Okumayı durdur" : "Sesli oku"}: ${baslik}`}
            onClick={() => (okunuyor ? ses.durdur() : ses.oku(id, okunacak))}
          >
            {okunuyor ? "Okumayı durdur" : "Sesli oku"}
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function Dayanak({ metin, acik }: { metin: string; acik: boolean }) {
  return (
    <details open={acik} className="mt-2">
      <summary className="inline-block cursor-pointer py-1 font-bold text-mor underline underline-offset-4">
        Belgedeki dayanağı
      </summary>
      <blockquote className="mt-1"><mark>{metin}</mark></blockquote>
    </details>
  );
}

function SureKarti({ sure, teblig, acik }: { sure: SureOgesi; teblig: string; acik: boolean }) {
  let sonuc: ReactNode;
  let buyuk: string;

  if (sure.tur === "sabit") {
    buyuk = sure.tarih;
    sonuc = <p>Bu tarih belgede yazıyor, hesaplanmadı.</p>;
  } else {
    buyuk = `${sure.sayi} ${BIRIM_ADI[sure.birim]}`;
    if (!sure.tebligdenBaslar) {
      sonuc = (
        <p>
          Dayanak cümlede sürenin tebliğle başladığı yazmıyor. Bu yüzden son tarih hesaplanmadı;
          başlangıcı kurumdan öğrenin.
        </p>
      );
    } else if (!teblig) {
      sonuc = <p>Tahmini son tarih için yukarıya tebliğ tarihini girin.</p>;
    } else {
      const bugun = bugunIso();
      const h = sonTarihHesapla(teblig, sure, bugun);
      sonuc = !h.tamam ? <p>Son tarih hesaplanamadı.</p> : (
        <div className="mt-2 border-l-8 border-mor pl-3">
          <p>Tahmini son tarih:</p>
          <p className="text-xl font-extrabold">{tarihiYaz(h.sonTarih)}</p>
          <p className="font-bold">Tahminidir, kurumdan teyit edin.</p>
          {h.sonTarih < bugun && <p>Bu tahmini tarih geçmiş görünüyor. Durumu kuruma sorun.</p>}
          {h.haftaSonu && <p>Hafta sonuna denk geliyor. Sürenin uzayıp uzamadığını kuruma sorun.</p>}
          {sure.birim === "is_gunu" && <p>Yalnızca hafta sonları çıkarıldı, resmî tatiller hesaba katılmadı.</p>}
        </div>
      );
    }
  }
  return (
    <li className="kutu">
      <h4 className="font-bold">{sure.konu}</h4>
      <p className="text-2xl font-extrabold">{buyuk}</p>
      {sonuc}
      <Dayanak metin={sure.dayanak} acik={acik} />
    </li>
  );
}

export function Sonuclar({ sonuc, belge, demo }: { sonuc: Sonuc; belge: string; demo: boolean }) {
  const ses = useSes();
  const [acik, setAcik] = useState(false);
  const [teblig, setTeblig] = useState("");
  const kimlik = useId();
  const { sureler, ozet, istenenler, basvuruYerleri, tutarlar, terimler } = sonuc;

  const hesaplanir = sureler.ogeler.some((s) => s.tur === "sureli" && s.tebligdenBaslar);
  const bugun = bugunIso();
  const tarihHatasi = (() => {
    if (!teblig) return "";
    const h = sonTarihHesapla(teblig, { sayi: 1, birim: "gun" }, bugun);
    return h.tamam ? "" : h.hata;
  })();

  const bos = (durum: keyof typeof DURUM_METNI) => <p className="kutu font-bold">{DURUM_METNI[durum]}</p>;
  const deger = (a: Sonuc["belgeTuru"]) => (
    <dd>
      <span className="text-xl font-bold">{a.ogeler[0]?.deger ?? DURUM_METNI[a.durum]}</span>
      {a.ogeler[0] && <Dayanak metin={a.ogeler[0].dayanak} acik={acik} />}
    </dd>
  );
  const konulu = (a: Sonuc["tutarlar"]) =>
    a.ogeler.length === 0 ? bos(a.durum) : (
      <ul className="space-y-4">
        {a.ogeler.map((o, i) => (
          <li key={i} className="kutu">
            <h4>{o.konu}</h4>
            <p className="text-xl font-bold">{o.deger}</p>
            <Dayanak metin={o.dayanak} acik={acik} />
          </li>
        ))}
      </ul>
    );

  return (
    <div>
      {demo && (
        <p className="kutu mt-4 bg-isaret">
          <strong>Demo:</strong> Bu sonuç önceden hazırlandı, yapay zekâ çalıştırılmadı.
        </p>
      )}
      <div className="yazdirma mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="dugme" aria-pressed={acik} onClick={() => setAcik(!acik)}>
          {acik ? "Bütün dayanakları gizle" : "Bütün dayanakları göster"}
        </button>
      </div>
      <p role="status" className="mt-2 font-bold empty:hidden">{ses.mesaj}</p>

      {sonuc.elenen > 0 && (
        <p className="kutu mt-4 border-hata">
          {sonuc.elenen} bilgi belgeyle doğrulanamadığı için gösterilmedi. Eksik bir şey olabilir;
          belgenin aslını da okuyun.
        </p>
      )}

      <dl className="mt-6 grid gap-6 sm:grid-cols-2">
        <div><dt>Gönderen kurum</dt>{deger(sonuc.gonderenKurum)}</div>
        <div><dt>Belge türü</dt>{deger(sonuc.belgeTuru)}</div>
      </dl>

      <Bolum id={`${kimlik}-ozet`} baslik="Kısaca ne diyor?" ses={ses}
        okunacak={ozet.ogeler.map((o) => o.metin).join(" ")}>
        {ozet.ogeler.length === 0 ? bos(ozet.durum) : (
          <ul className="space-y-3 text-xl">
            {ozet.ogeler.map((o, i) => (
              <li key={i}>{o.metin}<div className="text-base"><Dayanak metin={o.dayanak} acik={acik} /></div></li>
            ))}
          </ul>
        )}
      </Bolum>

      <Bolum id={`${kimlik}-sure`} baslik="Süre" ses={ses}
        okunacak={sureler.ogeler.map((s) =>
          s.tur === "sabit" ? `${s.konu}: ${s.tarih}.` : `${s.konu}: ${s.sayi} ${BIRIM_ADI[s.birim]}.`).join(" ")}>
        {hesaplanir && (
          <div className="mb-4 rounded-lg bg-mor-acik p-4">
            <label htmlFor={`${kimlik}-teblig`} className="font-bold">Yazı size hangi gün tebliğ edildi?</label>
            <p id={`${kimlik}-ipucu`}>
              Yazının size resmen ulaştığı gün. Zarfın veya tebliğ belgesinin üzerinde yazar. Girdiğiniz
              tarih cihazınızdan çıkmaz.
            </p>
            <input
              id={`${kimlik}-teblig`} type="date" className="alan mt-2 max-w-xs" value={teblig}
              min="2000-01-01" max={bugun} onChange={(e) => setTeblig(e.target.value)}
              aria-describedby={`${kimlik}-ipucu ${kimlik}-hata`} aria-invalid={Boolean(tarihHatasi)}
            />
            <p id={`${kimlik}-hata`} role="alert" className="font-bold text-hata">{tarihHatasi}</p>
            <p className="mt-2">
              Resmî ve adli tatiller, elektronik tebligat, muhtara bırakma gibi özel tebliğ kuralları
              sonucu değiştirebilir.
            </p>
          </div>
        )}
        {sureler.ogeler.length === 0 ? bos(sureler.durum) : (
          <ul aria-live="polite" className="space-y-4">
            {sureler.ogeler.map((s, i) => (
              <SureKarti key={i} sure={s} teblig={tarihHatasi ? "" : teblig} acik={acik} />
            ))}
          </ul>
        )}
        {sonuc.sureUyarisi && (
          <p className="kutu mt-3 border-hata font-bold">
            Dikkat: Belgede süreye benzeyen bir ifade var ama güvenle çıkarılamadı. Belgeyi okuyun ve
            süreyi kuruma sorun.
          </p>
        )}
      </Bolum>

      <Bolum id={`${kimlik}-liste`} baslik="Sizden istenenler" ses={ses}
        okunacak={istenenler.ogeler.map((o) => o.metin).join(" ")}>
        {istenenler.ogeler.length === 0 ? bos(istenenler.durum) : (
          <ul className="space-y-4">
            {istenenler.ogeler.map((o, i) => (
              <li key={i} className="kutu">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" className="mt-1 size-6 shrink-0 accent-mor" />
                  <span className="font-bold">{o.metin}</span>
                </label>
                <Dayanak metin={o.dayanak} acik={acik} />
              </li>
            ))}
          </ul>
        )}
      </Bolum>

      <Bolum id={`${kimlik}-yer`} baslik="Başvuru yeri" ses={ses}
        okunacak={basvuruYerleri.ogeler.map((o) => `${o.konu}: ${o.deger}.`).join(" ")}>
        {konulu(basvuruYerleri)}
      </Bolum>
      <Bolum id={`${kimlik}-tutar`} baslik="Tutar" ses={ses}
        okunacak={tutarlar.ogeler.map((o) => `${o.konu}: ${o.deger}.`).join(" ")}>
        {konulu(tutarlar)}
      </Bolum>

      <Bolum id={`${kimlik}-sozluk`} baslik="Zor terimler" ses={ses}
        okunacak={terimler.ogeler.map((t) => `${t.terim}: ${t.aciklama}`).join(" ")}>
        {terimler.ogeler.length === 0 ? (
          terimler.durum === "belirtilmemis" ? <p className="kutu">Açıklanacak terim bulunmadı.</p> : bos(terimler.durum)
        ) : (
          <dl className="space-y-4">
            {terimler.ogeler.map((t, i) => (
              <div key={i}>
                <dt className="font-bold">{t.terim}</dt>
                <dd>{t.aciklama}<Dayanak metin={t.dayanak} acik={acik} /></dd>
              </div>
            ))}
          </dl>
        )}
        <p className="mt-3">
          Terimlerin anlamı genel bilgidir. Dayanak, yalnızca terimin belgede geçtiği yeri gösterir.
        </p>
      </Bolum>

      <details className="kutu mt-10">
        <summary className="cursor-pointer font-bold">Açıklanan metnin tamamı (kişisel bilgiler gizli)</summary>
        <p className="mt-3 whitespace-pre-wrap">{belge}</p>
      </details>
    </div>
  );
}
