import type { ModelCiktisi, Sonuc, SureOgesi } from "./sema";
import { bosluklariSadelestir, cumlelereAyir, kucukHarf } from "./metin";
import { sayilariBul, sureleriBul } from "./sayi";
import { EN_FAZLA_SURE } from "./tarih";

export const EN_FAZLA_OZET_CUMLESI = 5;
const EN_KISA_DAYANAK = 12;

const harfRakam = (k: string | undefined) => k !== undefined && /[\p{L}\p{N}]/u.test(k);

/**
 * `aranan`, `kaynak` içinde sözcük ve sayı ortasından bölünmeden geçiyor mu?
 * "7 gün içinde" alıntısı "17 gün içinde" cümlesinde, "250,00 TL" de "1.250,00 TL"de
 * BULUNMAZ. `ekSerbest`, kurum adlarına gelen Türkçe ekler içindir ("Müdürlüğü" -> "Müdürlüğüne").
 */
function butunGecer(kaynak: string, aranan: string, ekSerbest = false): boolean {
  if (!aranan) return false;
  for (let i = kaynak.indexOf(aranan); i !== -1; i = kaynak.indexOf(aranan, i + 1)) {
    const once = kaynak[i - 1];
    const bitis = i + aranan.length;
    const sonra = kaynak[bitis];
    const basRakam = /\d/.test(aranan[0]);
    const sonRakam = /\d/.test(aranan.at(-1)!);
    const basBolunuyor =
      (harfRakam(aranan[0]) && harfRakam(once)) ||
      (basRakam && /[.,/]/.test(once ?? "") && /\d/.test(kaynak[i - 2] ?? ""));
    const sonBolunuyor =
      (harfRakam(aranan.at(-1)) && harfRakam(sonra) && !(ekSerbest && !sonRakam)) ||
      (sonRakam && /[.,/]/.test(sonra ?? "") && /\d/.test(kaynak[bitis + 1] ?? ""));
    if (!basBolunuyor && !sonBolunuyor) return true;
  }
  return false;
}

/**
 * Dayanak belgede birebir geçiyor mu? Tek hoşgörü boşluklardır: PDF satır sonları tek
 * boşluk sayılır. Harf, noktalama ve büyük/küçük harf farkı kabul edilmez.
 */
export function dayanakGeciyorMu(belge: string, dayanak: string): boolean {
  const d = bosluklariSadelestir(dayanak);
  return d.length >= EN_KISA_DAYANAK && butunGecer(bosluklariSadelestir(belge), d);
}

/** Değer, dayanağın içinde yazıldığı gibi geçiyor mu (büyük/küçük harf ve ek serbest)? */
function degerDayanakta(deger: string, dayanak: string): boolean {
  const d = kucukHarf(bosluklariSadelestir(deger));
  return d.length >= 2 && butunGecer(kucukHarf(bosluklariSadelestir(dayanak)), d, true);
}

/** İddiadaki her sayı ve süre dayanakta da olmalı. */
function sayilarTutuyor(iddia: string, dayanak: string): boolean {
  const kanitSureleri = sureleriBul(dayanak);
  const kanitSayilari = sayilariBul(dayanak);
  kanitSureleri.forEach((s) => kanitSayilari.add(String(s.sayi)));
  return (
    [...sayilariBul(iddia)].every((s) => kanitSayilari.has(s)) &&
    sureleriBul(iddia).every((s) =>
      kanitSureleri.some((k) => k.sayi === s.sayi && k.birim === s.birim),
    )
  );
}

// Belgede hiç geçmiyorsa açıklamada da geçemeyecek merci ve mevzuat kökleri.
const MERCI_KOKLERI = [
  "mahkeme", "hâkimli", "hakimli", "savcılı", "danıştay", "yargıtay", "sayıştay", "anayasa",
  "hakem", "ombudsman", "kamu denetçi", "noter", "icra", "kaymakam", "valili", "bakanlı",
  "kanun", "yönetmeli", "tüzük", "genelge", "madde",
];
const a2 = (s: string) => kucukHarf(s).replace(/â/g, "a");

function merciUydurulmamis(iddia: string, belge: string): boolean {
  const i = a2(iddia);
  const b = a2(belge);
  return MERCI_KOKLERI.map(a2).every((k) => !i.includes(k) || b.includes(k));
}

// Hukuki tavsiye ve sonuç tahmini kalıpları. Son çare süzgecidir; asıl sınır sistem isteminde.
const TAVSIYE =
  /kazanırsınız|kazanabilirsiniz|kazanma (şans|ihtimal)|kaybedersiniz|haklısınız|haksızsınız|iptal ettirebilirsiniz|büyük ihtimalle|(itiraz|dava|başvuru)\p{L}*[^.]{0,20}(kabul edilir|kabul edilecek|reddedilir|reddedilecek|sonuç vermez)|tavsiye ed|öneririm|öneririz|(itiraz etmelisiniz|dava açmalısınız)/u;

export const tavsiyeIceriyor = (metin: string) => TAVSIYE.test(kucukHarf(metin));

function belgedeSureIzi(belge: string): boolean {
  return cumlelereAyir(bosluklariSadelestir(belge)).some(
    (c) =>
      /içinde|içerisinde|kadar|süre/.test(kucukHarf(c)) &&
      sureleriBul(c).some((s) => s.sayi <= EN_FAZLA_SURE[s.birim]),
  );
}

/**
 * Model çıktısını belgeyle karşılaştırır; dayanağı tutmayan her bilgiyi atar.
 * `belge`, modele gönderilen maskeli metnin aynısı olmalıdır.
 */
export function denetle(belge: string, cikti: ModelCiktisi): Sonuc {
  let elenen = 0;

  const dayanakTamam = (iddia: string, dayanak: string) =>
    iddia.trim() !== "" &&
    dayanakGeciyorMu(belge, dayanak) &&
    sayilarTutuyor(iddia, dayanak) &&
    merciUydurulmamis(iddia, belge) &&
    !tavsiyeIceriyor(iddia);

  function suz<G, C>(girdiler: G[], cevir: (g: G) => C | null) {
    const ogeler: C[] = [];
    for (const g of girdiler) {
      const c = cevir(g);
      if (c === null) elenen++;
      else ogeler.push(c);
    }
    const durum = ogeler.length
      ? ("bulundu" as const)
      : girdiler.length
        ? ("dogrulanamadi" as const)
        : ("belirtilmemis" as const);
    return { durum, ogeler };
  }

  const ifadeSuz = (g: { metin: string; dayanak: string }) =>
    dayanakTamam(g.metin, g.dayanak) ? g : null;
  const konuluSuz = (g: { konu: string; deger: string; dayanak: string }) =>
    dayanakTamam(`${g.konu} ${g.deger}`, g.dayanak) && degerDayanakta(g.deger, g.dayanak) ? g : null;

  const ozet = suz(cikti.ozet, ifadeSuz);
  // Uzunluk sınırını da kod uygular. Fazla cümle hatalı değildir, elenen sayısına katılmaz.
  let cumle = 0;
  ozet.ogeler = ozet.ogeler.filter((o) => {
    cumle += cumlelereAyir(o.metin).length;
    return cumle <= EN_FAZLA_OZET_CUMLESI;
  });

  const sureler = suz(cikti.sureler, (s): SureOgesi | null => {
    if (!dayanakTamam(s.konu, s.dayanak)) return null;
    if (s.sayi !== null && s.birim !== null) {
      const { sayi, birim } = s;
      if (!Number.isInteger(sayi) || sayi < 1 || sayi > EN_FAZLA_SURE[birim]) return null;
      if (!sureleriBul(s.dayanak).some((k) => k.sayi === sayi && k.birim === birim)) return null;
      const tebligdenBaslar =
        s.baslangic === "teblig" && /tebli[gğ]|tebell[uü][gğ]/.test(kucukHarf(s.dayanak));
      return { tur: "sureli", konu: s.konu, sayi, birim, tebligdenBaslar, dayanak: s.dayanak };
    }
    if (s.sabitTarih && /\d/.test(s.sabitTarih) && degerDayanakta(s.sabitTarih, s.dayanak)) {
      return { tur: "sabit", konu: s.konu, tarih: s.sabitTarih, dayanak: s.dayanak };
    }
    return null;
  });

  const kurum = suz(cikti.gonderenKurum ? [cikti.gonderenKurum] : [], (g) =>
    dayanakTamam(g.deger, g.dayanak) && degerDayanakta(g.deger, g.dayanak) ? g : null,
  );
  const tur = suz(cikti.belgeTuru ? [cikti.belgeTuru] : [], (g) =>
    dayanakTamam(g.deger, g.dayanak) ? g : null,
  );
  const istenenler = suz(cikti.istenenler, ifadeSuz);
  const basvuruYerleri = suz(cikti.basvuruYerleri, konuluSuz);
  const tutarlar = suz(cikti.tutarlar, (g) => (/\d/.test(g.deger) ? konuluSuz(g) : null));
  const terimler = suz(cikti.terimler, (g) =>
    dayanakTamam(`${g.terim}: ${g.aciklama}`, g.dayanak) && degerDayanakta(g.terim, g.dayanak)
      ? g
      : null,
  );

  return {
    gonderenKurum: kurum,
    belgeTuru: tur,
    ozet,
    istenenler,
    sureler,
    basvuruYerleri,
    tutarlar,
    terimler,
    elenen,
    sureUyarisi: sureler.ogeler.length === 0 && belgedeSureIzi(belge),
  };
}
