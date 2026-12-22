import { describe, expect, it } from "vitest";
import { ifadeyiGizle, maskele, tcSaglamasiDogruMu } from "@/lib/maskele";
import { ORNEKLER } from "@/lib/ornekler";

const m = (s: string) => maskele(s).metin;

describe("maskeleme", () => {
  it.each([
    ["T.C. Kimlik No: 12345678901", "T.C. Kimlik No: [TC KİMLİK NO]"],
    ["TCKN12345678901 sayılı", "TCKN[TC KİMLİK NO] sayılı"],
    ["Kimlik no 123 456 789 01", "Kimlik no [TC KİMLİK NO]"],
    ["No 100 000 001 46", "No [TC KİMLİK NO]"], // sağlaması tutan, etiketsiz
    ["1234\u200B5678901", "[TC KİMLİK NO]"], // görünmez karakterle bölünmüş
    ["１２３４５６７８９０１", "[TC KİMLİK NO]"], // tam genişlikli rakamlar
  ])("TC kimlik no: %s", (girdi, beklenen) => expect(m(girdi)).toBe(beklenen));

  it.each([
    "0555 000 00 00", "05550000000", "0 (555) 000 00 00", "+90 555 000 00 00", "+905550000000",
    "905550000000", "0090 555 000 00 00", "555 000 00 00", "(555) 000 0000", "0555-000-00-00",
    "0212 000 00 00", "(0212) 000 00 00", "0850 000 00 00", "0.555.000.00.00", "0212 000 0000",
  ])("telefon: %s", (no) => expect(m(`Tel: ${no}, arayın`)).toBe("Tel: [TELEFON], arayın"));

  it.each([
    "TR000000000000000000000000",
    "TR00 0000 0000 0000 0000 0000 00",
    "tr00 0000 0000 0000 0000 0000 00",
    "TR 00 0000 0000 0000\n0000 0000 00",
    "TR00-0000-0000-0000-0000-0000-00",
  ])("IBAN: %s", (no) => expect(m(`Hesap ${no} üzerinden`)).toBe("Hesap [IBAN] üzerinden"));

  it.each(["ali.veli@example.com", "ALİ_ÖZ+x@posta.example.com.tr", "ali @ example.com"])(
    "e-posta: %s",
    (e) => expect(m(`Adres: ${e}.`)).toBe("Adres: [E-POSTA]."),
  );

  it("süre, tutar, tarih ve belge numaralarına dokunmaz", () => {
    const metin =
      "02.11.2026 10:30 tarihli KRG-2026-0001 sayılı yazı; 1.250.000,50 TL, 15 gün, 2577 sayılı Kanun, 05.05.2026, 532.123.456,78 TL, 10 20 30 40 50 6";
    expect(m(metin)).toBe(metin);
  });

  it("birden çok veriyi sayar ve tekrar uygulanınca değişmez", () => {
    const ilk = maskele("12345678901 / 12345678901 / 0555 000 00 00 / a@example.com");
    expect(ilk.sayilar).toEqual({ tc: 2, telefon: 1, iban: 0, eposta: 1 });
    const ikinci = maskele(ilk.metin);
    expect(ikinci.metin).toBe(ilk.metin);
    expect(ikinci.sayilar).toEqual({ tc: 0, telefon: 0, iban: 0, eposta: 0 });
  });

  it("isim ve adresi yakalamaz (bilinen sınırlılık; arayüzde söylenir)", () => {
    const metin = "Sayın Deniz Örnek, Kurgu Mahallesi Hayal Sokak";
    expect(m(metin)).toBe(metin);
  });

  it("örnek belgelerde açık kişisel numara kalmaz", () => {
    for (const o of ORNEKLER) expect(m(o.metin)).not.toMatch(/\d{11}|0555|TR00|@/);
  });

  it("kullanıcının seçtiği ifadeyi bütün sözcük olarak gizler", () => {
    expect(ifadeyiGizle("DENİZ IŞIK, Deniz Işık'ın evi, Denizli", "deniz ışık")).toEqual({
      metin: "[GİZLENDİ], [GİZLENDİ]'ın evi, Denizli", adet: 2,
    });
    expect(ifadeyiGizle("Denizli", "deniz").adet).toBe(0);
    expect(ifadeyiGizle("a b", " ").adet).toBe(0);
  });

  it("TC sağlaması", () => {
    expect(tcSaglamasiDogruMu("10000000146")).toBe(true);
    expect(tcSaglamasiDogruMu("12345678901")).toBe(false);
  });
});
