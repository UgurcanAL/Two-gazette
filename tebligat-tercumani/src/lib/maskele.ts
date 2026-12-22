import { belgeyiHazirla, kucukHarf } from "./metin";

export type MaskeTuru = "tc" | "telefon" | "iban" | "eposta";

export const MASKE_ETIKETI: Record<MaskeTuru, string> = {
  tc: "[TC KİMLİK NO]",
  telefon: "[TELEFON]",
  iban: "[IBAN]",
  eposta: "[E-POSTA]",
};

export type MaskeSonucu = { metin: string; sayilar: Record<MaskeTuru, number> };

const EPOSTA = /[\p{L}\p{N}._%+-]+ ?@ ?[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu;

// TR + 24 rakam; dörtlü gruplar, tire veya satır kırılması araya girebilir.
const IBAN = /(?<![\p{L}\p{N}])TR(?:[\s.-]{0,3}\d){24}(?!\d)/giu;

// 11 haneli bitişik sayı. Yanlış yazılmış numaralar da kişisel veri olabileceğinden
// sağlama hanesine bakılmaz; fazladan maskeleme eksik maskelemeye tercih edilir.
const TC_BITISIK = /(?<!\d)[1-9]\d{10}(?!\d)/g;

// Boşluk veya tireyle bölünmüş 11 hane: yalnızca sağlaması tutuyorsa ya da önünde
// "TC / kimlik" geçiyorsa maskelenir. Aksi hâlde yan yana duran sıradan sayılar da silinirdi.
const TC_BOLUNMUS = /(?<!\d[ -]?)[1-9](?:[ -]?\d){10}(?![ -]?\d)/g;
const TC_ETIKETI = /(?:t\.? ?c\.?|kimlik|tckn)[^\d\n]{0,30}$/i;

const AYIRAC = "[ .\\-/]{0,3}";
// (0|+90|0090) + alan kodu + 7 hane: 0212 444 55 66, +90 (532) 123 45 67 ...
const TELEFON_ONEKLI = new RegExp(
  `(?<![\\d.,])\\(?(?:\\+ ?90|0090|90(?=[ (-])|0)${AYIRAC}\\(?${AYIRAC}[2-58]\\d{2}\\)?${AYIRAC}\\d{3}${AYIRAC}\\d{2}${AYIRAC}\\d{2}(?!\\d)`,
  "g",
);
// Başında 0 olmayan cep numarası: 532 123 45 67, (532) 1234567
const TELEFON_CEP = new RegExp(
  `(?<![\\d.,])\\(?5\\d{2}\\)?${AYIRAC}\\d{3}${AYIRAC}\\d{2}${AYIRAC}\\d{2}(?!\\d)`,
  "g",
);
// 12 hane bitişik uluslararası biçim: 905321234567
const TELEFON_90 = /(?<!\d)\+?90[2-58]\d{9}(?!\d)/g;

/** TC kimlik numarasının 10. ve 11. sağlama hanelerini denetler. */
export function tcSaglamasiDogruMu(numara: string): boolean {
  if (!/^[1-9]\d{10}$/.test(numara)) return false;
  const h = [...numara].map(Number);
  const tek = h[0] + h[2] + h[4] + h[6] + h[8];
  const cift = h[1] + h[3] + h[5] + h[7];
  const onuncu = (((tek * 7 - cift) % 10) + 10) % 10;
  const onbirinci = h.slice(0, 10).reduce((a, b) => a + b, 0) % 10;
  return h[9] === onuncu && h[10] === onbirinci;
}

/**
 * TC kimlik no, telefon, IBAN ve e-postayı etiketle değiştirir. İsim ve adresi YAKALAMAZ.
 * İkinci kez uygulanması sonucu değiştirmez.
 */
export function maskele(ham: string): MaskeSonucu {
  const sayilar: Record<MaskeTuru, number> = { tc: 0, telefon: 0, iban: 0, eposta: 0 };
  const koy = (tur: MaskeTuru) => () => {
    sayilar[tur]++;
    return MASKE_ETIKETI[tur];
  };

  const metin = belgeyiHazirla(ham)
    .replace(EPOSTA, koy("eposta"))
    .replace(IBAN, koy("iban"))
    .replace(TC_BITISIK, koy("tc"))
    .replace(TELEFON_90, koy("telefon"))
    .replace(TELEFON_ONEKLI, koy("telefon"))
    .replace(TELEFON_CEP, koy("telefon"))
    .replace(TC_BOLUNMUS, (eslesen, konum: number, tumu: string) => {
      const onundeEtiket = TC_ETIKETI.test(tumu.slice(Math.max(0, konum - 40), konum));
      return onundeEtiket || tcSaglamasiDogruMu(eslesen.replace(/\D/g, "")) ? koy("tc")() : eslesen;
    });

  return { metin, sayilar };
}

export const GIZLI = "[GİZLENDİ]";

/** Kullanıcının yazdığı isim, adres gibi bir ifadeyi (bütün sözcük olarak) her yerde gizler. */
export function ifadeyiGizle(metin: string, ifade: string): { metin: string; adet: number } {
  const aranan = kucukHarf(belgeyiHazirla(ifade));
  const kaynak = kucukHarf(metin);
  // Küçük harfe çevirme uzunluğu değiştirdiyse konumlar kayar; o durumda dokunma.
  if (aranan.length < 2 || kaynak.length !== metin.length) return { metin, adet: 0 };

  const harf = (k: string | undefined) => k !== undefined && /[\p{L}\p{N}]/u.test(k);
  let sonuc = "";
  let son = 0;
  let adet = 0;
  for (let i = kaynak.indexOf(aranan); i !== -1; i = kaynak.indexOf(aranan, i + 1)) {
    const bitis = i + aranan.length;
    if (i < son || harf(kaynak[i - 1]) || harf(kaynak[bitis])) continue;
    sonuc += metin.slice(son, i) + GIZLI;
    son = bitis;
    adet++;
  }
  return { metin: sonuc + metin.slice(son), adet };
}
