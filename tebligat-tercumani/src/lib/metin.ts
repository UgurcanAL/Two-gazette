/** Metin yardımcıları: tarayıcıda ve sunucuda aynı kod çalışır. */

export const EN_FAZLA_KARAKTER = 30_000;

/**
 * Belgeyi tek biçime getirir. PDF'lerden gelen görünmez karakterler hem maskelemeyi
 * hem de dayanak denetimini atlatabileceği için en başta temizlenir.
 */
export function belgeyiHazirla(metin: string): string {
  return metin
    .normalize("NFC")
    .replace(/[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "")
    .replace(/[\uFF10-\uFF19]/g, (r) => String.fromCharCode(r.charCodeAt(0) - 0xfee0))
    .replace(/\r\n?/g, "\n")
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000\t]/g, " ")
    .trim();
}

/** Satır sonlarını ve ardışık boşlukları tek boşluğa indirir; başka hiçbir şeyi değiştirmez. */
export function bosluklariSadelestir(metin: string): string {
  return metin.normalize("NFC").replace(/\s+/g, " ").trim();
}

export function kucukHarf(metin: string): string {
  return metin.toLocaleLowerCase("tr");
}

export function cumlelereAyir(metin: string): string[] {
  const ayirici = new Intl.Segmenter("tr", { granularity: "sentence" });
  return [...ayirici.segment(metin)].map((p) => p.segment.trim()).filter(Boolean);
}
