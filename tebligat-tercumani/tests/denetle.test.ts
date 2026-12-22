import { describe, expect, it } from "vitest";
import { DEMO_CIKTILARI, demoCiktisi } from "@/lib/demo";
import { dayanakGeciyorMu, denetle, tavsiyeIceriyor } from "@/lib/denetle";
import { ifadeyiGizle, maskele } from "@/lib/maskele";
import { ORNEKLER } from "@/lib/ornekler";
import { ModelCiktisi, Sonuc } from "@/lib/sema";
import { sureleriBul } from "@/lib/sayi";

const BOS: ModelCiktisi = {
  gonderenKurum: null, belgeTuru: null, ozet: [], istenenler: [],
  sureler: [], basvuruYerleri: [], tutarlar: [], terimler: [],
};
const BELGE = `ÖRNEKKENT BELEDİYESİ
Borcun, tebliğ tarihinden itibaren 17 gün içinde
Mali Hizmetler Müdürlüğüne ödenmesi gerekir.
Toplam borç 1.250,00 TL olarak hesaplanmıştır.`;
const ODEME =
  "Borcun, tebliğ tarihinden itibaren 17 gün içinde Mali Hizmetler Müdürlüğüne ödenmesi gerekir.";
const BORC = "Toplam borç 1.250,00 TL olarak hesaplanmıştır.";
const calistir = (parca: Partial<ModelCiktisi>, belge = BELGE) => denetle(belge, { ...BOS, ...parca });

describe("dayanak belgede birebir geçmeli", () => {
  it("satır sonu farkını kabul eder", () => expect(dayanakGeciyorMu(BELGE, ODEME)).toBe(true));
  it.each([
    ["değişmiş sayı", ODEME.replace("17", "15")],
    ["değişmiş harf", ODEME.replace("Borcun", "borcun")],
    ["eksik noktalama", ODEME.replace(",", "")],
    ["üç noktayla kısaltma", "Borcun, ... ödenmesi gerekir."],
    ["belgede olmayan cümle", "İtiraz süresi otuz gündür."],
    ["boş", ""],
    ["çok kısa", "Borcun,"],
    ["sayının ortasından başlayan", "7 gün içinde Mali Hizmetler"],
    ["tutarın ortasından başlayan", "250,00 TL olarak hesaplanmıştır."],
    ["sözcüğün ortasında biten", "Mali Hizmetler Müd"],
    ["tutarın ortasında biten", "Toplam borç 1.250"],
  ])("%s: reddeder", (_, d) => expect(dayanakGeciyorMu(BELGE, d)).toBe(false));
});

describe("iddia dayanakla tutmalı", () => {
  it("doğru bilgiyi geçirir", () => {
    const s = calistir({
      gonderenKurum: { deger: "Örnekkent Belediyesi", dayanak: "ÖRNEKKENT BELEDİYESİ" },
      basvuruYerleri: [{ konu: "Ödeme", deger: "Mali Hizmetler Müdürlüğü", dayanak: ODEME }],
      tutarlar: [{ konu: "Borç", deger: "1.250,00 TL", dayanak: BORC }],
      sureler: [{ konu: "Ödeme", sayi: 17, birim: "gun", baslangic: "teblig", sabitTarih: null, dayanak: ODEME }],
    });
    expect(s.elenen).toBe(0);
    expect(s.sureler.ogeler[0]).toMatchObject({ sayi: 17, tebligdenBaslar: true });
  });

  it("gerçek cümleye iliştirilmiş uydurma tutarı atar", () => {
    const s = calistir({ tutarlar: [{ konu: "Borç", deger: "250,00 TL", dayanak: BORC }] });
    expect(s.tutarlar).toEqual({ durum: "dogrulanamadi", ogeler: [] });
    expect(s.elenen).toBe(1);
  });

  it("uydurma süreyi atar ve belgede süre olduğu konusunda uyarır", () => {
    const s = calistir({
      sureler: [{ konu: "Ödeme", sayi: 7, birim: "gun", baslangic: "teblig", sabitTarih: null, dayanak: ODEME }],
    });
    expect(s.sureler.durum).toBe("dogrulanamadi");
    expect(s.sureUyarisi).toBe(true);
  });

  it("yanlış birimi atar (gün yerine iş günü)", () => {
    const s = calistir({
      sureler: [{ konu: "Ödeme", sayi: 17, birim: "is_gunu", baslangic: "teblig", sabitTarih: null, dayanak: ODEME }],
    });
    expect(s.sureler.ogeler).toEqual([]);
  });

  it("dayanakta tebliğ geçmiyorsa süreyi tebliğe bağlamaz", () => {
    const cumle = "Eksikler 10 gün içinde tamamlanmalıdır.";
    const s = calistir(
      { sureler: [{ konu: "Eksikler", sayi: 10, birim: "gun", baslangic: "teblig", sabitTarih: null, dayanak: cumle }] },
      cumle,
    );
    expect(s.sureler.ogeler[0]).toMatchObject({ tebligdenBaslar: false });
  });

  it("belgede yazmayan sabit tarihi atar", () => {
    const s = calistir({
      sureler: [{ konu: "Ödeme", sayi: null, birim: null, baslangic: "diger", sabitTarih: "31.12.2026", dayanak: ODEME }],
    });
    expect(s.sureler.ogeler).toEqual([]);
  });

  it("uydurma merciyi ve kanun maddesini atar", () => {
    const s = calistir({
      basvuruYerleri: [{ konu: "Dava", deger: "Örnekkent İdare Mahkemesi", dayanak: ODEME }],
      ozet: [
        { metin: "Borç 6183 sayılı Kanuna göre istenmiştir.", dayanak: BORC },
        { metin: "Karara karşı mahkemeye gidilebilir.", dayanak: ODEME },
      ],
    });
    expect(s.elenen).toBe(3);
    expect(s.ozet.durum).toBe("dogrulanamadi");
  });

  it("tavsiye ve sonuç tahminini atar", () => {
    for (const t of [
      "İtiraz ederseniz kazanırsınız.",
      "İtirazınız büyük ihtimalle olumlu sonuçlanır.",
      "İtirazınız kabul edilir.",
      "Ödemenizi tavsiye ederiz.",
    ]) expect(tavsiyeIceriyor(t), t).toBe(true);
    expect(tavsiyeIceriyor("Karara karşı 15 gün içinde başvurulabilir.")).toBe(false);
  });

  it("özeti 5 cümleyle sınırlar", () => {
    const s = calistir({ ozet: Array.from({ length: 8 }, () => ({ metin: "Borcunuz var.", dayanak: BORC })) });
    expect(s.ozet.ogeler).toHaveLength(5);
    const iki = calistir({ ozet: Array.from({ length: 4 }, () => ({ metin: "Borcunuz var. Ödenmeli.", dayanak: BORC })) });
    expect(iki.ozet.ogeler).toHaveLength(2);
  });

  it("belgede olmayanı 'belirtilmemiş' sayar", () => {
    const s = calistir({}, "Evrakın en kısa sürede iletilmesi rica olunur.");
    expect(s.sureler.durum).toBe("belirtilmemis");
    expect(s.sureUyarisi).toBe(false);
  });
});

describe("Türkçe süre ifadeleri", () => {
  it.each([
    ["otuz (30) gün içinde", 30, "gun"], ["on beş gün", 15, "gun"], ["onbeş gün", 15, "gun"],
    ["7 (yedi) gün", 7, "gun"], ["yüz yirmi gün", 120, "gun"], ["BİR AY İÇİNDE", 1, "ay"],
    ["yedi iş günü", 7, "is_gunu"], ["2 haftalık süre", 2, "hafta"], ["15 günlük", 15, "gun"],
  ])("%s", (metin, sayi, birim) => expect(sureleriBul(metin)).toContainEqual({ sayi, birim }));

  it("benzer sözcükleri süre saymaz", () => {
    expect(sureleriBul("3 güncel belge ve 2 ayrı form")).toEqual([]);
  });
});

describe("demo sonuçları", () => {
  it.each(ORNEKLER.map((o) => [o.id, o] as const))("%s: hepsi denetimden geçer", (id, o) => {
    expect(o.metin).toContain("KURGUSAL");
    const belge = maskele(o.metin).metin;
    const cikti = demoCiktisi(belge);
    expect(cikti).toBe(DEMO_CIKTILARI[id]);
    const sonuc = Sonuc.parse(denetle(belge, ModelCiktisi.parse(cikti)));
    expect(sonuc.elenen).toBe(0);
    expect(sonuc.sureUyarisi).toBe(false);
    expect(sonuc.ozet.ogeler).toHaveLength(cikti!.ozet.length);
  });

  it("süresiz yazıda süre, yer ve tutar belirtilmemiştir", () => {
    const o = ORNEKLER.find((x) => x.id === "suresiz")!;
    const s = denetle(maskele(o.metin).metin, DEMO_CIKTILARI.suresiz);
    for (const a of [s.sureler, s.basvuruYerleri, s.tutarlar]) expect(a.durum).toBe("belirtilmemis");
  });

  it("örnek olmayan metin için sonuç uydurmaz", () => {
    expect(demoCiktisi("Başka bir yazı. 15 gün içinde ödeyin.")).toBeNull();
    const trafik = ORNEKLER[0].metin;
    expect(demoCiktisi(trafik.replace("15 gün", "90 gün"))).toBeNull();
    expect(demoCiktisi("[GİZLENDİ]")).toBeNull();
  });

  it("isim gizlenince örnek yine tanınır", () => {
    const { metin, adet } = ifadeyiGizle(ORNEKLER[0].metin, "deniz örnek");
    expect(adet).toBe(1);
    expect(demoCiktisi(metin)).toBe(DEMO_CIKTILARI.trafik);
  });
});
