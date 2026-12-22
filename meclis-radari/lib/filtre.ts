import { KONULAR, type Konu, type YayindakiKarar } from "./tipler";
import { katla, kelimeler, kucuk } from "./metin";

export type Filtre = { q?: string; konu?: string; mahalle?: string };

export const konuMu = (s: string | undefined): s is Konu => (KONULAR as readonly string[]).includes(s ?? "");

/** Konu ve mahalle birebir, metin aramasında her kelime (büyük/küçük ve Türkçe harf duyarsız) aranır. */
export function filtrele(kararlar: YayindakiKarar[], f: Filtre): YayindakiKarar[] {
  const terimler = kelimeler(f.q ?? "");
  return kararlar.filter((k) => {
    if (konuMu(f.konu) && k.islenmis.konu !== f.konu) return false;
    if (f.mahalle && !k.islenmis.mahalleler.some((m) => kucuk(m.ad) === kucuk(f.mahalle!))) return false;
    if (!terimler.length) return true;
    const havuz = katla(
      [k.kararNo, k.islenmis.baslik, ...k.islenmis.ozet.map((o) => o.cumle), k.metin].join(" "),
    );
    return terimler.every((t) => havuz.includes(t));
  });
}

export function mahalleListesi(kararlar: YayindakiKarar[]): string[] {
  return [...new Set(kararlar.flatMap((k) => k.islenmis.mahalleler.map((m) => m.ad)))].sort((a, b) =>
    a.localeCompare(b, "tr"),
  );
}

export type Sayim<T extends string = string> = { anahtar: T; sayi: number };

export function konuSayimi(kararlar: YayindakiKarar[]): Sayim<Konu>[] {
  return KONULAR.map((konu) => ({ anahtar: konu, sayi: kararlar.filter((k) => k.islenmis.konu === konu).length })).sort(
    (a, b) => b.sayi - a.sayi,
  );
}

/** Bir karar birden çok mahalleyi anabilir; toplam bu yüzden karar sayısını aşabilir. */
export function mahalleSayimi(kararlar: YayindakiKarar[]): Sayim[] {
  return mahalleListesi(kararlar)
    .map((m) => ({ anahtar: m, sayi: filtrele(kararlar, { mahalle: m }).length }))
    .sort((a, b) => b.sayi - a.sayi);
}
