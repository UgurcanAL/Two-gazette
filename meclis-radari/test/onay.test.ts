import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db";
import * as depo from "@/lib/depo";
import { kisiselVeriBul, maskele } from "@/lib/maskele";
import { ORNEK_CIKTI, ORNEK_KARAR_NO } from "@/lib/ornek-karar";
import { bosDb } from "./yardimci";

const ornekMetin = readFileSync(new URL("../ornekler/ornek-karar.txt", import.meta.url), "utf8");
const duzgun = structuredClone(ORNEK_CIKTI);
duzgun.ozet[2].dayanak = "Kütüphane, pazartesi hariç haftanın altı günü hizmet verecektir.";

let db: Db;
let id: number;
const ekle = () => depo.kararEkle(db, { kararNo: ORNEK_KARAR_NO, tarih: "2026-12-14", metin: ornekMetin });
const maskeleHepsini = () => depo.maskeOnayla(db, id, kisiselVeriBul(depo.kararGetir(db, id)!.hamMetin!), false);

beforeEach(() => {
  db = bosDb();
  id = ekle();
});

describe("maskeleme", () => {
  it("ad, adres ve telefonu önerir", () => {
    const b = kisiselVeriBul(depo.kararGetir(db, id)!.hamMetin!);
    expect(b).toEqual(
      expect.arrayContaining([
        { ifade: "Deniz Örnekoğlu", tur: "ad" },
        { ifade: "Lale Sokak No: 12 Daire: 4", tur: "adres" },
        { ifade: "0500 000 00 00", tur: "telefon" },
      ]),
    );
    expect(b).toHaveLength(3);
  });
  it("kimlik no, IBAN ve e-postayı bulur; tutarı kişisel veri sanmaz", () => {
    const b = kisiselVeriBul("Kimlik 12345678901, TR00 0000 0000 0000 0000 0000 00, a.b@ornek.org ve 412.000.000 TL.");
    expect(b.map((x) => x.tur).sort()).toEqual(["eposta", "iban", "tc"]);
  });
  it("ekli ve büyük harfli yazımı da maskeler, sözcük içine dokunmaz", () => {
    expect(maskele("CAN IŞIK geldi. Can Işık'ın dilekçesi. Can Işıkları", [{ ifade: "Can Işık", tur: "ad" }]).metin).toBe(
      "[AD SOYAD] geldi. [AD SOYAD]'ın dilekçesi. Can Işıkları",
    );
  });
  it("onaydan sonra ham metin silinir ve denetim kaydına kişisel veri yazılmaz", () => {
    maskeleHepsini();
    const k = depo.kararGetir(db, id)!;
    expect(k).toMatchObject({ durum: "ozet_bekliyor", hamMetin: null });
    expect(k.metin).toContain("Başvuru sahibi [AD SOYAD], [ADRES] adresinden");
    expect(JSON.stringify([k, depo.kayitlar(db, id)])).not.toMatch(/Örnekoğlu|Lale|0500/);
  });
  it("maskelenmemiş bulgu varsa açık onay ister", () => {
    expect(() => depo.maskeOnayla(db, id, [], false)).toThrow(/Deniz Örnekoğlu/);
    expect(depo.kararGetir(db, id)!.durum).toBe("maske_bekliyor");
    depo.maskeOnayla(db, id, [], true);
    expect(depo.kararGetir(db, id)!.durum).toBe("ozet_bekliyor");
  });
  it("sonradan eklenen maske özete ve dayanağa da uygulanır", () => {
    maskeleHepsini();
    depo.taslakKaydet(db, id, duzgun, "ornek");
    depo.ekMaske(db, id, { ifade: "sağlık ocağı", tur: "diger" });
    const k = depo.kararGetir(db, id)!;
    expect(k.metin + JSON.stringify(k.islenmis)).not.toContain("sağlık ocağı");
    depo.onaylaVeYayimla(db, id, k.islenmis!, true);
  });
});

describe("onay akışı", () => {
  it("maskeleme onaylanmadan özet üretilemez", () => {
    expect(() => depo.taslakKaydet(db, id, duzgun, "ornek")).toThrow(depo.KuralHatasi);
  });
  it("onaydan önce halka açık hiçbir sorguda görünmez", () => {
    maskeleHepsini();
    depo.taslakKaydet(db, id, duzgun, "test-modeli");
    expect(depo.yayindakiKararlar(db)).toEqual([]);
    expect(depo.yayindakiKarar(db, id)).toBeNull();
    depo.onaylaVeYayimla(db, id, duzgun, true);
    expect(depo.yayindakiKararlar(db).map((k) => k.kararNo)).toEqual([ORNEK_KARAR_NO]);
  });
  it("dayanağı hatalı özet onaylansa bile yayımlanmaz", () => {
    maskeleHepsini();
    depo.taslakKaydet(db, id, ORNEK_CIKTI, "ornek");
    expect(() => depo.onaylaVeYayimla(db, id, ORNEK_CIKTI, true)).toThrow(/Özet 3: Dayanak, orijinal metinde birebir geçmiyor/);
    expect(depo.kararGetir(db, id)!.durum).toBe("onay_bekliyor");
  });
  it("karşılaştırma onayı olmadan yayımlanmaz", () => {
    maskeleHepsini();
    depo.taslakKaydet(db, id, duzgun, "ornek");
    expect(() => depo.onaylaVeYayimla(db, id, duzgun, false)).toThrow(/karşılaştırdığınızı/);
  });
  it("düzeltmenin eski ve yeni hâlini, onayı ve taslağı kaydeder", () => {
    maskeleHepsini();
    depo.taslakKaydet(db, id, ORNEK_CIKTI, "ornek");
    depo.onaylaVeYayimla(db, id, duzgun, true);
    const k = depo.kayitlar(db, id);
    expect(k.map((x) => x.eylem)).toEqual([
      "Karar eklendi",
      "Maskeleme onaylandı",
      "Yapay zekâ taslağı oluşturuldu",
      "Düzeltme",
      "Onaylandı ve yayımlandı",
    ]);
    expect(k[3]).toMatchObject({
      alan: "Özet 3 dayanağı",
      eski: ORNEK_CIKTI.ozet[2].dayanak,
      yeni: duzgun.ozet[2].dayanak,
    });
  });
  it("denetim kaydı değiştirilemez ve silinemez", () => {
    expect(() => db.prepare("UPDATE denetim_kaydi SET eylem = 'x'").run()).toThrow(/değiştirilemez/);
    expect(() => db.prepare("DELETE FROM denetim_kaydi").run()).toThrow(/silinemez/);
  });
  it("yayındaki karar doğrudan düzeltilemez; gerekçeyle geri çekilir", () => {
    maskeleHepsini();
    depo.taslakKaydet(db, id, duzgun, "ornek");
    depo.onaylaVeYayimla(db, id, duzgun, true);
    expect(() => depo.duzelt(db, id, { ...duzgun, baslik: "Başka" })).toThrow(depo.KuralHatasi);
    expect(() => depo.yayindanKaldir(db, id, " ")).toThrow(/Gerekçe/);
    depo.yayindanKaldir(db, id, "Yazım hatası");
    expect(depo.yayindakiKararlar(db)).toEqual([]);
  });
  it("ret ham metni de siler; aynı karar no iki kez eklenemez", () => {
    expect(ekle).toThrow(/zaten kayıtlı/);
    depo.reddet(db, id, "Yanlış belge");
    expect(depo.kararGetir(db, id)).toMatchObject({ durum: "reddedildi", hamMetin: null });
    expect(ekle()).not.toBe(id);
  });
});
