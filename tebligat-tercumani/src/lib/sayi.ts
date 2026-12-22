import { kucukHarf } from "./metin";

export const BIRIMLER = ["gun", "is_gunu", "hafta", "ay", "yil"] as const;
export type Birim = (typeof BIRIMLER)[number];
export type Sure = { sayi: number; birim: Birim };

const BIRLER: Record<string, number> = {
  bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9,
};
const ONLAR: Record<string, number> = {
  on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90,
};

/** Tek sözcüğü (bitişik "onbeş" dahil) sayıya çevirir. */
function sozcukDegeri(s: string): number | null {
  if (s in BIRLER) return BIRLER[s];
  if (s in ONLAR) return ONLAR[s];
  if (s === "yüz") return 100;
  for (const [on, deger] of Object.entries(ONLAR)) {
    const kalan = s.slice(on.length);
    if (s.startsWith(on) && kalan in BIRLER) return deger + BIRLER[kalan];
  }
  return null;
}

/** Yazıyla sayı dizisini çözer: ["yüz","yirmi","beş"] -> 125. Çözemezse null. */
function yaziylaSayi(sozcukler: string[]): number | null {
  let toplam = 0;
  let onceki = Infinity;
  for (const s of sozcukler) {
    const d = sozcukDegeri(s);
    if (d === null) return null;
    if (d === 100 && toplam > 1 && toplam < 10) {
      toplam *= 100;
      onceki = 100;
      continue;
    }
    // Basamaklar küçülerek gitmeli: "on beş" olur, "beş on" olmaz.
    const basamak = d >= 100 ? 100 : d >= 10 ? 10 : 1;
    if (basamak >= onceki) return null;
    onceki = d % 10 !== 0 ? 1 : basamak;
    toplam += d;
  }
  return sozcukler.length ? toplam : null;
}

const GUN = /^gün(ü|lük|de|den|dür)?$/;
const HAFTA = /^hafta(lık|dır)?$/;
const AY = /^ay(ı|lık|dır)?$/;
const YIL = /^yıl(ı|lık|dır)?$/;

/** Metindeki "15 gün", "on beş (15) gün", "yedi iş günü", "bir ay" gibi süreleri bulur. */
export function sureleriBul(metin: string): Sure[] {
  const parcalar = kucukHarf(metin).match(/\d+(?:[.,/]\d+)*|\p{L}+/gu) ?? [];
  const bulunan: Sure[] = [];

  parcalar.forEach((p, i) => {
    let birim: Birim | null = null;
    let son = i;
    if (GUN.test(p)) {
      birim = "gun";
      if (parcalar[i - 1] === "iş") {
        birim = "is_gunu";
        son = i - 1;
      }
    } else if (HAFTA.test(p)) birim = "hafta";
    else if (AY.test(p)) birim = "ay";
    else if (YIL.test(p)) birim = "yil";
    if (!birim) return;

    const onceki = parcalar[son - 1];
    if (!onceki) return;
    if (/^\d+$/.test(onceki)) {
      bulunan.push({ sayi: Number(onceki), birim });
      return;
    }
    // En uzun geçerli yazıyla sayı dizisini al.
    for (let boy = Math.min(4, son); boy >= 1; boy--) {
      const sayi = yaziylaSayi(parcalar.slice(son - boy, son));
      if (sayi !== null) {
        bulunan.push({ sayi, birim });
        return;
      }
    }
  });
  return bulunan;
}

/** "1.250,00" -> "1250", "1.250,50" -> "1250,5", "007" -> "7" */
function sayiyiSadelestir(ham: string): string {
  let s = ham;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "");
  if (/^\d+,\d+$/.test(s)) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace(/^0+(?=\d)/, "");
}

/** Metindeki rakamla yazılmış sayılar; tarihler ayrıca gün, ay ve yıl olarak da eklenir. */
export function sayilariBul(metin: string): Set<string> {
  const sonuc = new Set<string>();
  for (const ham of metin.match(/\d+(?:[.,/]\d+)*/g) ?? []) {
    const tarih = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(ham);
    if (tarih) tarih.slice(1).forEach((p) => sonuc.add(sayiyiSadelestir(p)));
    else sonuc.add(sayiyiSadelestir(ham));
  }
  return sonuc;
}
