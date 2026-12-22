import { harfMi, kucuk } from "./metin";

export const MASKE_TURLERI = {
  ad: "[AD SOYAD]",
  adres: "[ADRES]",
  tc: "[KİMLİK NO]",
  telefon: "[TELEFON]",
  eposta: "[E-POSTA]",
  iban: "[IBAN]",
  diger: "[KİŞİSEL VERİ]",
} as const;
export type MaskeTuru = keyof typeof MASKE_TURLERI;
export const TUR_ADI: Record<MaskeTuru, string> = {
  ad: "Ad soyad",
  adres: "Adres",
  tc: "Kimlik no",
  telefon: "Telefon",
  eposta: "E-posta",
  iban: "IBAN",
  diger: "Diğer",
};
export type Maske = { ifade: string; tur: MaskeTuru };

const AD = String.raw`\p{Lu}[\p{Ll}]+(?:\s\p{Lu}[\p{Ll}]+)?\s\p{Lu}[\p{L}]+`;

const KALIPLAR: [MaskeTuru, RegExp][] = [
  ["iban", /(?<![\p{L}\d])(TR\d{2}(?:\s?\d{4}){5}\s?\d{2})(?!\d)/giu],
  ["eposta", /([\p{L}\d._%+-]+@[\p{L}\d-]+(?:\.[\p{L}\d-]+)+)/gu],
  ["tc", /(?<!\d)([1-9]\d{10})(?!\d)/g],
  ["telefon", /(?<!\d)((?:\+?90[\s-]?|0)?\(?[2-5]\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2})(?!\d)/g],
  [
    "adres",
    /(?<![\p{L}\d])((?:[\p{Lu}\d][\p{L}\d.]*\s+){1,4}?(?:Sokağı|Sokak|Sok\.|Sk\.|Caddesi|Cadde|Cad\.|Bulvarı)\s*,?\s*(?:No|Numara)\s*[:.]?\s*\d+(?:[/-]\d+)?(?:\s*,?\s*(?:Kat|Daire|D)\s*[:.]?\s*\d+)*)/gu,
  ],
  [
    "ad",
    new RegExp(
      String.raw`(?<!\p{L})(?:[Ss]ayın|[Bb]ay|[Bb]ayan|[Vv]atandaş|[Bb]aşvuran|[Bb]aşvuru sahibi|[Dd]ilekçe sahibi|[Hh]ak sahibi|[Mm]aliki?)\s+(${AD})`,
      "gu",
    ),
  ],
  [
    "ad",
    new RegExp(
      String.raw`(?<!\p{L})(${AD})(?=\s+(?:isimli|adlı)|['’]\p{Ll}+\s+(?:dilekçe|başvuru|talep|taşınmaz|hisse)|\s*\(?\s*T\.?\s?C\.?)`,
      "gu",
    ),
  ],
];

/** Kişisel veri olabilecek ifadeleri önerir. Kesin karar yöneticinindir. */
export function kisiselVeriBul(metin: string): Maske[] {
  const gorulen = new Map<string, Maske>();
  for (const [tur, kalip] of KALIPLAR) {
    for (const e of metin.matchAll(kalip)) {
      const ifade = e[1].trim();
      const zatenIcinde = [...gorulen.keys()].some((k) => k.includes(ifade));
      if (!zatenIcinde) gorulen.set(ifade, { ifade, tur });
    }
  }
  return [...gorulen.values()];
}

/** Yalnızca seçilen ifadeleri etiketle değiştirir; metnin geri kalanına dokunamaz. */
export function maskele(metin: string, maskeler: Maske[]): { metin: string; bulunamayan: string[] } {
  const bulunamayan: string[] = [];
  let sonuc = metin;
  for (const { ifade, tur } of [...maskeler].sort((a, b) => b.ifade.length - a.ifade.length)) {
    const ara = kucuk(ifade.trim().replace(/\s+/g, " "));
    if (!ara) continue;
    let cikti = "";
    let son = 0;
    let sayi = 0;
    const m = kucuk(sonuc);
    const kaynak = m.length === sonuc.length ? m : sonuc;
    for (let i = kaynak.indexOf(ara); i !== -1; i = kaynak.indexOf(ara, Math.max(i + 1, son))) {
      if (harfMi(kaynak[i - 1]) || harfMi(kaynak[i + ara.length])) continue;
      cikti += sonuc.slice(son, i) + MASKE_TURLERI[tur];
      son = i + ara.length;
      sayi++;
    }
    sonuc = cikti + sonuc.slice(son);
    // Daha uzun bir ifadenin parçası olarak zaten maskelenmiş olabilir.
    if (!sayi && !maskeler.some((d) => d.ifade !== ifade && kucuk(d.ifade).includes(ara))) bulunamayan.push(ifade);
  }
  return { metin: sonuc, bulunamayan };
}

/** Yönetici denetiminden geçmeyen kısa metinler (vatandaş soruları) için otomatik maskeleme. */
export const otomatikMaskele = (s: string) => maskele(s, kisiselVeriBul(s)).metin;
