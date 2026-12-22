import { describe, expect, it } from "vitest";
import { yayindakiKararlar } from "@/lib/depo";
import { filtrele, konuSayimi, mahalleListesi, mahalleSayimi } from "@/lib/filtre";
import { ornekDb } from "./yardimci";

const k = yayindakiKararlar(ornekDb());
const nolar = (f: Parameters<typeof filtrele>[1]) => filtrele(k, f).map((x) => x.kararNo);

describe("filtreleme", () => {
  it("filtre yoksa 15 kararın tümünü yeniden eskiye verir", () => {
    expect(nolar({})).toHaveLength(15);
    expect(nolar({})[0]).toBe("2026/120");
  });
  it("konuya göre süzer", () => {
    expect(nolar({ konu: "imar" })).toEqual(["2026/103", "2026/52", "2026/12"]);
  });
  it("mahalleye göre süzer", () => {
    expect(nolar({ mahalle: "Gülpınar" })).toEqual(["2026/120", "2026/58", "2026/31"]);
  });
  it("konu, mahalle ve aramayı birlikte uygular", () => {
    expect(nolar({ konu: "ulasim", mahalle: "Akasya", q: "bisiklet" })).toEqual(["2026/73"]);
    expect(nolar({ konu: "imar", mahalle: "Akasya", q: "bisiklet" })).toEqual([]);
  });
  it("aramada Türkçe harf ve büyük/küçük harf fark etmez", () => {
    expect(nolar({ q: "OTOBÜS" })).toEqual(["2026/18"]);
    expect(nolar({ q: "yagmur suyu" })).toEqual(["2026/66"]);
    expect(nolar({ q: "İLKOKUL" })).toEqual(["2026/103"]);
  });
  it("karar numarasıyla bulur, geçersiz konuyu yok sayar", () => {
    expect(nolar({ q: "2026/58" })).toEqual(["2026/58"]);
    expect(nolar({ konu: "uydurma" })).toHaveLength(15);
  });
});

describe("pano sayımları", () => {
  it("5 mahalle vardır ve konu toplamı karar sayısına eşittir", () => {
    expect(mahalleListesi(k)).toEqual(["Akasya", "Çınaraltı", "Değirmenbaşı", "Gülpınar", "Yenidere"]);
    expect(konuSayimi(k).reduce((t, s) => t + s.sayi, 0)).toBe(15);
    expect(mahalleSayimi(k).find((m) => m.anahtar === "Akasya")?.sayi).toBe(4);
  });
});
