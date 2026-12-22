import { describe, expect, it } from "vitest";
import { sonTarihHesapla, tarihCoz } from "@/lib/tarih";
import type { Birim } from "@/lib/sayi";

const BUGUN = "2026-12-22";
const son = (teblig: string, sayi: number, birim: Birim) => {
  const s = sonTarihHesapla(teblig, { sayi, birim }, BUGUN);
  return s.tamam ? s.sonTarih : s.hata;
};

describe("son tarih hesabı", () => {
  it.each<[string, number, Birim, string, string]>([
    ["2026-11-02", 15, "gun", "2026-11-17", "tebliğ günü sayılmaz"],
    ["2026-12-20", 15, "gun", "2027-01-04", "yıl geçişi"],
    ["2024-02-28", 1, "gun", "2024-02-29", "artık yıl"],
    ["2026-03-28", 2, "gun", "2026-03-30", "Avrupa yaz saati geçişi günü kaydırmaz"],
    ["2026-11-02", 2, "hafta", "2026-11-16", "hafta"],
    ["2026-11-02", 1, "ay", "2026-12-02", "ay"],
    ["2026-01-31", 1, "ay", "2026-02-28", "kısa ay"],
    ["2024-01-31", 1, "ay", "2024-02-29", "kısa ay, artık yıl"],
    ["2026-12-05", 1, "ay", "2027-01-05", "ay hesabında yıl geçişi"],
    ["2024-02-29", 1, "yil", "2025-02-28", "yıl"],
    ["2026-11-13", 1, "is_gunu", "2026-11-16", "cumadan sonraki iş günü pazartesi"],
    ["2026-11-14", 1, "is_gunu", "2026-11-16", "cumartesi tebliğ"],
    ["2026-11-16", 7, "is_gunu", "2026-11-25", "7 iş günü"],
  ])("%s + %i %s = %s (%s)", (t, n, b, beklenen) => expect(son(t, n, b)).toBe(beklenen));

  it("hafta sonuna denk geleni işaretler ama kaydırmaz", () => {
    expect(sonTarihHesapla("2026-11-06", { sayi: 15, birim: "gun" }, BUGUN)).toEqual({
      tamam: true, sonTarih: "2026-11-21", haftaSonu: true,
    });
  });

  it("geçersiz girdileri reddeder", () => {
    expect(son("2026-02-30", 15, "gun")).toMatch(/Geçerli/);
    expect(son("", 15, "gun")).toMatch(/Geçerli/);
    expect(son("0026-11-02", 15, "gun")).toMatch(/Geçerli/);
    expect(son("2026-12-23", 15, "gun")).toMatch(/gelecekte/);
    for (const n of [0, -1, 1.5, NaN, 1e9]) expect(son("2026-11-02", n, "gun")).toMatch(/hesaplanamadı/);
    expect(tarihCoz("2026-13-01")).toBeNull();
  });
});
