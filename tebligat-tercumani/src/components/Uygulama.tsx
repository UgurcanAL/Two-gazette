"use client";
import { useEffect, useRef, useState } from "react";
import { ifadeyiGizle, maskele, type MaskeTuru } from "@/lib/maskele";
import { EN_FAZLA_KARAKTER } from "@/lib/metin";
import { ORNEKLER } from "@/lib/ornekler";
import type { Yanit } from "@/lib/sema";
import { sunucuyaSor } from "./sunucuyaSor";
import { pdfMetni } from "./pdf";
import { Sonuclar } from "./Sonuclar";

type Adim = "giris" | "onay" | "sonuc";
const ADIMLAR: { id: Adim; ad: string }[] = [
  { id: "giris", ad: "Yazıyı ekle" },
  { id: "onay", ad: "Kontrol et" },
  { id: "sonuc", ad: "Açıklamayı oku" },
];
const TUR_ADI: Record<MaskeTuru, string> = {
  tc: "TC kimlik no", telefon: "telefon", iban: "IBAN", eposta: "e-posta",
};

function sayimMetni(sayilar: Record<MaskeTuru, number>): string {
  const p = (Object.keys(TUR_ADI) as MaskeTuru[])
    .filter((t) => sayilar[t] > 0)
    .map((t) => `${sayilar[t]} ${TUR_ADI[t]}`);
  return p.length ? `Gizlenenler: ${p.join(", ")}.` : "Otomatik gizlenecek bir numara veya e-posta bulunmadı.";
}

/** Maskeli metni açıklatır. Hata mesajı kullanıcıya olduğu gibi gösterilir. */
export type Cozumleyici = (maskeliMetin: string, iptal: AbortSignal) => Promise<Yanit>;
export type Mod = "demo" | "canli" | "artifact";

const ONAY_METNI: Record<Mod, string> = {
  demo: "Metni kontrol ettim. Açıklanması için kullanılmasını onaylıyorum. (Demo modunda yapay zekâ servisine gönderilmez.)",
  canli:
    "Metni kontrol ettim. Yukarıda göründüğü hâliyle, açıklanması için yurt dışındaki Anthropic yapay zekâ servisine gönderilmesini onaylıyorum. Bu uygulama metni saklamaz; Anthropic, kullanılan modele ve yasal yükümlülüklerine göre bir süre saklayabilir.",
  artifact:
    "Metni kontrol ettim. Yukarıda göründüğü hâliyle, kendi Claude hesabım üzerinden yurt dışındaki Anthropic yapay zekâ servisine gönderilmesini onaylıyorum. Bu sayfa metni saklamaz; Anthropic, hesabımın koşullarına göre saklayabilir. (Değiştirilmemiş hazır örnekler gönderilmez.)",
};

export function Uygulama({ mod, cozumle = sunucuyaSor }: { mod: Mod; cozumle?: Cozumleyici }) {
  const demo = mod === "demo";
  const [adim, setAdim] = useState<Adim>("giris");
  const [ham, setHam] = useState("");
  const [maskeli, setMaskeli] = useState("");
  const [bilgi, setBilgi] = useState("");
  const [gizlenecek, setGizlenecek] = useState("");
  const [onay, setOnay] = useState(false);
  const [hata, setHata] = useState("");
  const [mesgul, setMesgul] = useState<"" | "pdf" | "istek">("");
  const [yanit, setYanit] = useState<Yanit | null>(null);

  const baslik = useRef<HTMLHeadingElement>(null);
  const ilkCizim = useRef(true);
  const istek = useRef<AbortController | null>(null);

  // Adım değişince ekran okuyucu ve klavye yeni bölümün başına gelsin.
  useEffect(() => {
    if (ilkCizim.current) {
      ilkCizim.current = false;
      return;
    }
    baslik.current?.focus();
    window.scrollTo({ top: 0 });
  }, [adim]);

  async function pdfSec(e: React.ChangeEvent<HTMLInputElement>) {
    const dosya = e.target.files?.[0];
    e.target.value = "";
    if (!dosya) return;
    setHata("");
    setMesgul("pdf");
    try {
      setHam(await pdfMetni(dosya));
      setBilgi("PDF okundu. Metin aşağıdaki kutuda.");
    } catch (h) {
      setHata(h instanceof Error ? h.message : "PDF okunamadı.");
    } finally {
      setMesgul("");
    }
  }

  function kontroleGec(e: React.FormEvent) {
    e.preventDefault();
    const sonuc = maskele(ham);
    if (sonuc.metin.length < 40) return setHata("Metin çok kısa. Yazının tamamını ekleyin.");
    if (sonuc.metin.length > EN_FAZLA_KARAKTER) {
      return setHata(`Metin çok uzun. En fazla ${EN_FAZLA_KARAKTER.toLocaleString("tr-TR")} karakter olabilir.`);
    }
    setMaskeli(sonuc.metin);
    setBilgi(sayimMetni(sonuc.sayilar));
    setOnay(false);
    setHata("");
    setAdim("onay");
  }

  // Onay, ekranda görünen metne verilir; metin değişirse onay düşer.
  function maskeliDegis(metin: string) {
    setMaskeli(metin);
    setOnay(false);
  }

  function gizle(e: React.FormEvent) {
    e.preventDefault();
    const s = ifadeyiGizle(maskeli, gizlenecek);
    if (s.adet) {
      maskeliDegis(s.metin);
      setGizlenecek("");
    }
    setBilgi(s.adet ? `${s.adet} yerde gizlendi.` : "Bu ifade metinde bulunamadı.");
  }

  async function gonder() {
    const yeniden = maskele(maskeli);
    if (yeniden.metin !== maskeli.trim()) {
      maskeliDegis(yeniden.metin);
      setBilgi("Eklediğiniz bölümde kişisel bilgi bulundu ve gizlendi. Metni yeniden kontrol edip onaylayın.");
      return;
    }
    setHata("");
    setMesgul("istek");
    const denetleyici = new AbortController();
    istek.current = denetleyici;
    try {
      const y = await cozumle(yeniden.metin, denetleyici.signal);
      setMaskeli(yeniden.metin);
      setYanit(y);
      setHam(""); // Maskesiz metin artık gerekmiyor; bellekte tutma.
      setAdim("sonuc");
    } catch (h) {
      if (denetleyici.signal.aborted) return;
      setHata(h instanceof Error ? h.message : "Beklenmeyen bir hata oluştu.");
    } finally {
      setMesgul("");
    }
  }

  function bastan() {
    setHam("");
    setMaskeli("");
    setYanit(null);
    setBilgi("");
    setHata("");
    setOnay(false);
    setAdim("giris");
  }

  const hataKutusu = (
    <p role="alert" className={hata ? "kutu mt-4 border-hata font-bold text-hata" : ""}>{hata}</p>
  );

  return (
    <>
      <ol aria-label="Adımlar" className="yazdirma mt-4 flex flex-wrap gap-x-6 gap-y-1">
        {ADIMLAR.map((a, i) => (
          <li
            key={a.id}
            aria-current={a.id === adim ? "step" : undefined}
            className={a.id === adim ? "border-b-4 border-mor font-bold" : "border-b-4 border-transparent"}
          >
            {i + 1}. {a.ad}
          </li>
        ))}
      </ol>

      {adim === "giris" && (
        <form onSubmit={kontroleGec} className="mt-8">
          <h2 ref={baslik} tabIndex={-1} className="text-2xl font-bold">Gelen yazıyı ekleyin</h2>
          <p className="mt-2">Sade Türkçeyle ne dediğini, sizden ne istediğini ve süresini gösterelim.</p>

          {demo && (
            <p className="kutu mt-4 bg-isaret">
              <strong>Demo:</strong> Yapay zekâ bağlı değil. Yalnızca aşağıdaki kurgusal örnekler
              açıklanabilir; kendi yazınız açıklanmaz.
            </p>
          )}

          {mod === "artifact" && (
            <p className="kutu mt-4 bg-mor-acik">
              Hazır örnekler önceden yazılmış <strong>Demo</strong> sonuçlarını gösterir. Kendi yazınız
              ise Claude hesabınızla açıklanır ve kullanım hakkınızdan düşer.
            </p>
          )}

          <fieldset className="mt-6">
            <legend className="font-bold">Kurgusal bir örnekle deneyin</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {ORNEKLER.map((o) => (
                <button
                  key={o.id} type="button"
                  className="min-h-12 cursor-pointer rounded-lg border-2 border-cizgi p-3 text-left hover:border-mor hover:bg-mor-acik"
                  onClick={() => {
                    setHam(o.metin);
                    setHata("");
                    setBilgi(`"${o.ad}" örneği aşağıdaki kutuya eklendi.`);
                  }}
                >
                  <span className="block font-bold text-mor">{o.ad}</span>
                  <span className="block">{o.aciklama}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-8">
            <label htmlFor="pdf" className="font-bold">PDF seçin</label>
            <p id="pdf-ipucu">Dosya cihazınızda okunur, yüklenmez. Taranmış görüntüler okunamaz.</p>
            <input
              id="pdf" type="file" accept="application/pdf,.pdf" onChange={pdfSec}
              disabled={mesgul === "pdf"} aria-describedby="pdf-ipucu"
              className="alan mt-2 file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-mor file:px-4 file:py-2 file:font-bold file:text-white"
            />
          </div>

          <div className="mt-6">
            <label htmlFor="metin" className="font-bold">Ya da metni buraya yapıştırın</label>
            <textarea
              id="metin" rows={10} className="alan mt-2" value={ham} spellCheck={false}
              autoComplete="off" onChange={(e) => setHam(e.target.value)}
            />
          </div>

          <p role="status" className="mt-2 font-bold empty:hidden">{mesgul === "pdf" ? "PDF okunuyor…" : bilgi}</p>
          {hataKutusu}
          <button type="submit" className="dugme dugme-ana mt-4 w-full sm:w-auto" disabled={mesgul !== ""}>
            Kişisel bilgileri gizle ve devam et
          </button>
        </form>
      )}

      {adim === "onay" && (
        <div className="mt-8">
          <h2 ref={baslik} tabIndex={-1} className="text-2xl font-bold">Gönderilecek metni kontrol edin</h2>
          <p role="status" className="mt-2 font-bold">{bilgi}</p>
          <p className="kutu mt-4 border-hata">
            <strong>İsim ve adres otomatik yakalanamayabilir.</strong> Metni okuyun. Görünmesini
            istemediğiniz bilgileri aşağıdan gizleyin veya metinden silin.
          </p>

          <form onSubmit={gizle} className="mt-6">
            <label htmlFor="gizle" className="font-bold">Gizlenecek isim, adres veya numara</label>
            <div className="mt-2 flex flex-wrap gap-3">
              <input
                id="gizle" className="alan min-w-0 flex-1 basis-60" value={gizlenecek} autoComplete="off"
                onChange={(e) => setGizlenecek(e.target.value)}
              />
              <button type="submit" className="dugme" disabled={gizlenecek.trim().length < 2 || mesgul !== ""}>
                Metinde gizle
              </button>
            </div>
          </form>

          <label htmlFor="maskeli" className="mt-6 block font-bold">Gönderilecek metin</label>
          <textarea
            id="maskeli" rows={14} className="alan mt-2" value={maskeli} spellCheck={false}
            autoComplete="off" readOnly={mesgul !== ""} onChange={(e) => maskeliDegis(e.target.value)}
          />

          <label className="mt-6 flex cursor-pointer items-start gap-3">
            <input
              type="checkbox" className="mt-1 size-6 shrink-0 accent-mor" checked={onay}
              disabled={mesgul !== ""} onChange={(e) => setOnay(e.target.checked)}
            />
            <span>
              {ONAY_METNI[mod]}
            </span>
          </label>

          {hataKutusu}
          <p role="status" className="mt-4 font-bold empty:hidden">
            {mesgul === "istek" ? "Yazı açıklanıyor. Bu bir dakikayı bulabilir…" : ""}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="dugme dugme-ana" disabled={!onay || mesgul !== ""} onClick={gonder}>
              Onayla ve açıkla
            </button>
            <button
              type="button" className="dugme"
              onClick={() => {
                if (mesgul) return istek.current?.abort();
                setBilgi("");
                setHata("");
                setAdim("giris");
              }}
            >
              {mesgul ? "Vazgeç" : "Geri dön"}
            </button>
          </div>
        </div>
      )}

      {adim === "sonuc" && yanit && (
        <div className="mt-8">
          <h2 ref={baslik} tabIndex={-1} className="text-2xl font-bold">Yazının açıklaması</h2>
          <Sonuclar sonuc={yanit.sonuc} belge={maskeli} demo={yanit.mod === "demo"} />
          <button type="button" className="dugme dugme-ana yazdirma mt-8" onClick={bastan}>
            Yeni yazı ekle
          </button>
        </div>
      )}
    </>
  );
}
