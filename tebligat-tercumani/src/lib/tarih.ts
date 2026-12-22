import type { Birim, Sure } from "./sayi";

/**
 * Son tarih hesabı. Model bu dosyaya karışmaz: yalnızca belgede yazan sayı ve birim
 * (dayanağı denetlendikten sonra) ile kullanıcının girdiği tebliğ tarihi kullanılır.
 * Tarihler "YYYY-AA-GG" biçiminde ve UTC'de işlenir; saat dilimi günü kaydıramaz.
 */

export type TarihSonucu =
  | { tamam: true; sonTarih: string; haftaSonu: boolean }
  | { tamam: false; hata: string };

export const EN_FAZLA_SURE: Record<Birim, number> = {
  gun: 3650, is_gunu: 1000, hafta: 520, ay: 120, yil: 10,
};

const GUN_MS = 86_400_000;

export function tarihCoz(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const t = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return t.toISOString().slice(0, 10) === iso ? t : null;
}

const isoYaz = (t: Date) => t.toISOString().slice(0, 10);
const gunEkle = (t: Date, n: number) => new Date(t.getTime() + n * GUN_MS);
const haftaSonuMu = (t: Date) => t.getUTCDay() === 0 || t.getUTCDay() === 6;

function ayEkle(t: Date, n: number): Date {
  const yil = t.getUTCFullYear();
  const ay = t.getUTCMonth() + n;
  // Hedef ayda o gün yoksa ayın son günü alınır: 31 Ocak + 1 ay = 28/29 Şubat.
  const sonGun = new Date(Date.UTC(yil, ay + 1, 0)).getUTCDate();
  return new Date(Date.UTC(yil, ay, Math.min(t.getUTCDate(), sonGun)));
}

/** Tebliğ günü sayılmaz; süre ertesi gün işlemeye başlar. Resmî tatiller hesaba katılmaz. */
export function sonTarihHesapla(tebligTarihi: string, sure: Sure, bugun: string): TarihSonucu {
  const baslangic = tarihCoz(tebligTarihi);
  if (!baslangic || baslangic.getUTCFullYear() < 2000) {
    return { tamam: false, hata: "Geçerli bir tebliğ tarihi girin." };
  }
  if (tebligTarihi > bugun) return { tamam: false, hata: "Tebliğ tarihi gelecekte olamaz." };
  if (!Number.isInteger(sure.sayi) || sure.sayi < 1 || sure.sayi > EN_FAZLA_SURE[sure.birim]) {
    return { tamam: false, hata: "Belgedeki süre hesaplanamadı." };
  }

  let son = baslangic;
  switch (sure.birim) {
    case "gun": son = gunEkle(baslangic, sure.sayi); break;
    case "hafta": son = gunEkle(baslangic, sure.sayi * 7); break;
    case "ay": son = ayEkle(baslangic, sure.sayi); break;
    case "yil": son = ayEkle(baslangic, sure.sayi * 12); break;
    case "is_gunu":
      for (let kalan = sure.sayi; kalan > 0; ) {
        son = gunEkle(son, 1);
        if (!haftaSonuMu(son)) kalan--;
      }
  }
  return { tamam: true, sonTarih: isoYaz(son), haftaSonu: haftaSonuMu(son) };
}

export function tarihiYaz(iso: string): string {
  const t = tarihCoz(iso);
  if (!t) return iso;
  return new Intl.DateTimeFormat("tr-TR", { dateStyle: "full", timeZone: "UTC" }).format(t);
}

/** Kullanıcının bulunduğu yerdeki bugünün tarihi. */
export function bugunIso(t = new Date()): string {
  const iki = (n: number) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}`;
}
