import type { Islenmis } from "./tipler";
import { kelimeler, mahalleAnmalari, sayilar, sozcukGecer } from "./metin";

/**
 * Dayanak denetimi. Yapay zekâya güvenmez: her iddianın dayanağını metinde birebir arar.
 * "hata" yayını engeller, "uyari" yöneticinin dikkatini çeker.
 */
export type Bulgu = { duzey: "hata" | "uyari"; alan: string; mesaj: string };

const EN_AZ_KELIME = 4;

export function dayanakGecerli(metin: string, dayanak: string): boolean {
  return dayanak.trim() === dayanak && kelimeler(dayanak).length >= EN_AZ_KELIME && metin.includes(dayanak);
}

function dayanakHatasi(metin: string, dayanak: string): string | null {
  if (!dayanak.trim()) return "Dayanak cümle boş.";
  if (dayanak.trim() !== dayanak) return "Dayanağın başında veya sonunda boşluk var.";
  if (!metin.includes(dayanak)) return "Dayanak, orijinal metinde birebir geçmiyor.";
  if (kelimeler(dayanak).length < EN_AZ_KELIME) return `Dayanak çok kısa (en az ${EN_AZ_KELIME} kelime).`;
  return null;
}

/** Dayanak cümle sınırlarında mı başlıyor ve bitiyor? Yarım alıntı anlamı değiştirebilir. */
function tamCumle(metin: string, dayanak: string): boolean {
  const i = metin.indexOf(dayanak);
  const once = metin.slice(0, i).trimEnd().at(-1);
  return (once === undefined || /[.!?:;]/.test(once) || metin[i - 1] === "\n") && /[.!?;:]$/.test(dayanak);
}

/** Cümlede geçip kaynakta geçmeyen sayılar ve mahalle adları. */
export function dayanaksizOgeler(cumle: string, kaynak: string): string[] {
  const izinli = new Set(sayilar(kaynak));
  return [
    ...sayilar(cumle).filter((s) => !izinli.has(s)),
    ...mahalleAnmalari(cumle).filter((m) => !sozcukGecer(kaynak, m)),
  ];
}

const YORUM =
  /(?<!\p{L})(başarılı|başarısız|skandal|müjde|maalesef|rezalet|harika|muhteşem|yetersiz kal|haksız|vizyoner|iktidar|muhalefet|partisi|partili)/iu;

export function denetle(metin: string, v: Islenmis): Bulgu[] {
  const b: Bulgu[] = [];
  const hata = (alan: string, mesaj: string) => b.push({ duzey: "hata", alan, mesaj });
  const uyari = (alan: string, mesaj: string) => b.push({ duzey: "uyari", alan, mesaj });

  const iddia = (alan: string, cumle: string, dayanak: string) => {
    if (!cumle.trim()) hata(alan, "Cümle boş.");
    const h = dayanakHatasi(metin, dayanak);
    if (h) hata(alan, h);
    else if (!tamCumle(metin, dayanak)) uyari(alan, "Dayanak tam bir cümle değil; anlamı değiştirmediğini kontrol edin.");
    const eksik = dayanaksizOgeler(cumle, metin);
    if (eksik.length) hata(alan, `Metinde geçmeyen bilgi: ${eksik.join(", ")}.`);
    else if (!h) {
      const zayif = dayanaksizOgeler(cumle, dayanak);
      if (zayif.length) uyari(alan, `Metinde var ama bu dayanakta yok: ${zayif.join(", ")}.`);
    }
    if (YORUM.test(cumle)) uyari(alan, "Yorum veya siyasi ifade olabilir; tarafsızlığını kontrol edin.");
  };

  if (!v.baslik.trim()) hata("Başlık", "Başlık boş.");
  const baslikEksik = dayanaksizOgeler(v.baslik, metin);
  if (baslikEksik.length) hata("Başlık", `Metinde geçmeyen bilgi: ${baslikEksik.join(", ")}.`);
  if (YORUM.test(v.baslik)) uyari("Başlık", "Yorum veya siyasi ifade olabilir; tarafsızlığını kontrol edin.");

  if (v.ozet.length !== 3) hata("Özet", `Özet 3 cümle olmalı; şu an ${v.ozet.length}.`);
  v.ozet.forEach((o, i) => iddia(`Özet ${i + 1}`, o.cumle, o.dayanak));
  v.etki.forEach((e, i) => iddia(`Etki ${i + 1}`, e.aciklama, e.dayanak));

  v.mahalleler.forEach((m) => {
    const alan = `Mahalle: ${m.ad || "(boş)"}`;
    const h = dayanakHatasi(metin, m.dayanak);
    if (h) hata(alan, h);
    if (!sozcukGecer(metin, m.ad)) hata(alan, "Bu mahalle adı metinde geçmiyor.");
    else if (!h && !sozcukGecer(m.dayanak, m.ad)) hata(alan, "Mahalle adı dayanak cümlede geçmiyor.");
  });
  const listede = v.mahalleler.map((m) => m.ad).join(" | ");
  const atlanan = mahalleAnmalari(metin).filter((a) => !sozcukGecer(listede, a));
  if (atlanan.length) uyari("Mahalleler", `Metinde geçen ama listede olmayan: ${atlanan.join(", ")}.`);

  if (v.butce) {
    const h = dayanakHatasi(metin, v.butce.dayanak);
    if (h) hata("Bütçe", h);
    else if (!/\d/.test(v.butce.tutar) || !sozcukGecer(v.butce.dayanak, v.butce.tutar))
      hata("Bütçe", "Tutar, dayanak cümlede aynı yazımla geçmiyor.");
  } else if (/\d\s*(TL|₺|lira)/i.test(metin)) uyari("Bütçe", "Metinde bir tutar var ama bütçe “Belirtilmemiş”.");

  if (v.oylama) {
    const h = dayanakHatasi(metin, v.oylama.dayanak);
    if (h) hata("Oylama", h);
    else if (!/(^|[^\p{L}])(oy|kabul|ret|red)/iu.test(v.oylama.sonuc) || !sozcukGecer(v.oylama.dayanak, v.oylama.sonuc))
      hata("Oylama", "Oylama sonucu, dayanak cümlede aynı yazımla geçmiyor.");
  } else if (/oy\s?(birliği|çokluğu)/i.test(metin)) uyari("Oylama", "Metinde oylama sonucu var ama “Belirtilmemiş”.");

  return b;
}

export const hatalar = (b: Bulgu[]) => b.filter((x) => x.duzey === "hata");

/** Karar metni içine yapay zekâya yönelik talimat gömülmüş olabilir mi? Yalnızca yöneticiyi uyarmak içindir. */
export const talimatSuphesi = (metin: string) =>
  /(önceki|yukarıdaki) (tüm )?(talimat|komut)|talimatları (yok say|unut)|sistem mesajı|system prompt|ignore (all|any|previous)|yapay zek[aâ]ya not/i.test(
    metin,
  );
