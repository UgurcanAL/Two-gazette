/** Türkçe metin yardımcıları. Tarayıcıda da çalışır; sunucuya özgü bir şey içermez. */

/** Satır sonlarını ve boşlukları tek biçime getirir. Karşılaştırmalar hep bu sürüm üzerinden yapılır. */
export function normallestir(metin: string): string {
  return metin
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u00AD\u200B-\u200D\uFEFF]/g, "")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");
}

export const kucuk = (s: string) => s.normalize("NFC").toLocaleLowerCase("tr");

const SADE: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };

/** Aramada "cinaralti" yazan da "Çınaraltı"yı bulsun diye harfleri sadeleştirir. */
export const katla = (s: string) => kucuk(s).replace(/[çğıöşüâîû]/g, (h) => SADE[h]);

export const kelimeler = (s: string) => katla(s).match(/[\p{L}\d]+/gu) ?? [];

/** Metindeki sayı öbekleri: "4.250.000", "2026/41", "17.30" tek parça sayılır. */
export const sayilar = (s: string) => s.match(/\d+(?:[.,:/-]\d+)*/g) ?? [];

/** İfade metinde bağımsız bir sözcük (öbeği) olarak geçiyor mu? Kesme işaretli ekler serbesttir. */
export function sozcukGecer(metin: string, ifade: string): boolean {
  const m = kucuk(metin);
  const i = kucuk(ifade.trim());
  if (!i) return false;
  for (let k = m.indexOf(i); k !== -1; k = m.indexOf(i, k + 1)) {
    if (!harfMi(m[k - 1]) && !harfMi(m[k + i.length])) return true;
  }
  return false;
}

export const harfMi = (c: string | undefined) => c !== undefined && /[\p{L}\d]/u.test(c);

/** "X Mahallesi" kalıbındaki adların son sözcüğü. */
export function mahalleAnmalari(metin: string): string[] {
  const bulunan = [...metin.matchAll(/(\p{Lu}\p{L}+)\s+[Mm]ahalle/gu)].map((e) => e[1]);
  return [...new Set(bulunan)].filter((a) => !["Bu", "Her", "Söz", "İlgili", "Tüm", "Beş"].includes(a));
}

export function tarihYaz(iso: string): string {
  const [y, a, g] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, a - 1, g)),
  );
}

export function zamanYaz(iso: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Istanbul",
  }).format(new Date(iso));
}
