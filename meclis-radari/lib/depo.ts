import type { Db } from "./db";
import { denetle, hatalar } from "./denetim";
import { kisiselVeriBul, maskele, TUR_ADI, type Maske } from "./maskele";
import { normallestir } from "./metin";
import { IslenmisSema, type Durum, type Islenmis, type Karar, type Kayit, type YayindakiKarar } from "./tipler";

/** Kullanıcıya gösterilebilir iş kuralı hatası. */
export class KuralHatasi extends Error {}

type Satir = {
  id: number;
  karar_no: string;
  tarih: string;
  durum: Durum;
  ham_metin: string | null;
  metin: string | null;
  islenmis: string | null;
  kaynak: string | null;
  onay_zamani: string | null;
};

const cevir = (s: Satir): Karar => ({
  id: s.id,
  kararNo: s.karar_no,
  tarih: s.tarih,
  durum: s.durum,
  hamMetin: s.ham_metin,
  metin: s.metin,
  islenmis: s.islenmis ? IslenmisSema.parse(JSON.parse(s.islenmis)) : null,
  kaynak: s.kaynak,
  onayZamani: s.onay_zamani,
});

const YONETICI = "yönetici";
const simdi = () => new Date().toISOString();

export function kayitYaz(
  db: Db,
  kararId: number,
  eylem: string,
  d: { alan?: string; eski?: string; yeni?: string; aktor?: string; zaman?: string } = {},
) {
  db.prepare(
    "INSERT INTO denetim_kaydi (karar_id, zaman, aktor, eylem, alan, eski, yeni) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(kararId, d.zaman ?? simdi(), d.aktor ?? YONETICI, eylem, d.alan ?? null, d.eski ?? null, d.yeni ?? null);
}

export const tumKararlar = (db: Db): Karar[] =>
  (db.prepare("SELECT * FROM karar ORDER BY tarih DESC, id DESC").all() as Satir[]).map(cevir);

/** Halka açık sayfaların kullandığı tek kapı: onaylanmamış kayıt buradan çıkamaz. */
export const yayindakiKararlar = (db: Db): YayindakiKarar[] =>
  (db.prepare("SELECT * FROM karar WHERE durum = 'yayinda' ORDER BY tarih DESC, id DESC").all() as Satir[]).map(
    (s) => cevir(s) as YayindakiKarar,
  );

export function kararGetir(db: Db, id: number): Karar | null {
  const s = db.prepare("SELECT * FROM karar WHERE id = ?").get(id) as Satir | undefined;
  return s ? cevir(s) : null;
}

export const yayindakiKarar = (db: Db, id: number): YayindakiKarar | null => {
  const k = kararGetir(db, id);
  return k?.durum === "yayinda" ? (k as YayindakiKarar) : null;
};

export const kayitlar = (db: Db, kararId: number): Kayit[] =>
  db
    .prepare(
      "SELECT id, karar_id AS kararId, zaman, aktor, eylem, alan, eski, yeni FROM denetim_kaydi WHERE karar_id = ? ORDER BY id",
    )
    .all(kararId) as Kayit[];

function bekle(db: Db, id: number, ...izinli: Durum[]): Karar {
  const k = kararGetir(db, id);
  if (!k) throw new KuralHatasi("Karar bulunamadı.");
  if (!izinli.includes(k.durum)) throw new KuralHatasi("Bu işlem kararın şu anki durumunda yapılamaz. Sayfayı yenileyin.");
  return k;
}

export function kararEkle(db: Db, g: { kararNo: string; tarih: string; metin: string }): number {
  const kararNo = g.kararNo.trim();
  const metin = normallestir(g.metin);
  if (!/^\d{4}\/\d{1,5}$/.test(kararNo)) throw new KuralHatasi("Karar no “2026/41” biçiminde olmalı.");
  const t = new Date(`${g.tarih}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g.tarih) || Number.isNaN(+t) || t.toISOString().slice(0, 10) !== g.tarih)
    throw new KuralHatasi("Geçerli bir tarih girin.");
  if (metin.length < 80) throw new KuralHatasi("Karar metni çok kısa. PDF taranmış görüntüyse metni elle yapıştırın.");
  if (metin.length > 60_000) throw new KuralHatasi("Karar metni çok uzun (en fazla 60.000 karakter).");
  return db.transaction(() => {
    if (db.prepare("SELECT 1 FROM karar WHERE karar_no = ? AND durum <> 'reddedildi'").get(kararNo))
      throw new KuralHatasi(`${kararNo} numaralı karar zaten kayıtlı.`);
    const id = Number(
      db
        .prepare("INSERT INTO karar (karar_no, tarih, durum, ham_metin) VALUES (?, ?, 'maske_bekliyor', ?)")
        .run(kararNo, g.tarih, metin).lastInsertRowid,
    );
    kayitYaz(db, id, "Karar eklendi");
    return id;
  })();
}

const maskeOzeti = (m: Maske[]) => {
  const say = new Map<string, number>();
  for (const { tur } of m) say.set(TUR_ADI[tur], (say.get(TUR_ADI[tur]) ?? 0) + 1);
  return [...say].map(([t, n]) => `${t}: ${n}`).join(", ") || "Maskelenecek ifade seçilmedi";
};

/** İlk maskeleme: ham metni siler, yalnızca maskeli sürümü bırakır. Kayda kişisel verinin kendisi yazılmaz. */
export function maskeOnayla(db: Db, id: number, maskeler: Maske[], kalanlarOnayli: boolean) {
  db.transaction(() => {
    const k = bekle(db, id, "maske_bekliyor");
    const { metin, bulunamayan } = maskele(k.hamMetin!, maskeler);
    if (bulunamayan.length) throw new KuralHatasi(`Metinde bulunamadı: ${bulunamayan.join(", ")}`);
    const kalan = kisiselVeriBul(metin);
    if (kalan.length && !kalanlarOnayli)
      throw new KuralHatasi(
        `Maskelenmemiş olası kişisel veri var: ${kalan.map((x) => x.ifade).join(", ")}. Maskeleyin ya da kişisel veri olmadığını onaylayın.`,
      );
    db.prepare("UPDATE karar SET metin = ?, ham_metin = NULL, durum = 'ozet_bekliyor' WHERE id = ?").run(metin, id);
    kayitYaz(db, id, "Maskeleme onaylandı", { yeni: maskeOzeti(maskeler) });
  })();
  // Eski sayfalar WAL dosyasında da kalmasın.
  db.pragma("wal_checkpoint(TRUNCATE)");
}

/** Gözden kaçan bir kişisel veri için sonradan maskeleme; özet ve dayanaklara da uygulanır. */
export function ekMaske(db: Db, id: number, maske: Maske) {
  db.transaction(() => {
    const k = bekle(db, id, "ozet_bekliyor", "onay_bekliyor");
    const { metin, bulunamayan } = maskele(k.metin!, [maske]);
    if (bulunamayan.length || metin === k.metin) throw new KuralHatasi("Bu ifade metinde bulunamadı.");
    const uygula = <T>(d: T): T =>
      (typeof d === "string"
        ? maskele(d, [maske]).metin
        : Array.isArray(d)
          ? d.map(uygula)
          : d && typeof d === "object"
            ? Object.fromEntries(Object.entries(d).map(([a, b]) => [a, uygula(b)]))
            : d) as T;
    db.prepare("UPDATE karar SET metin = ?, islenmis = ? WHERE id = ?").run(
      metin,
      k.islenmis ? JSON.stringify(uygula(k.islenmis)) : null,
      id,
    );
    kayitYaz(db, id, "Ek maskeleme", { yeni: maskeOzeti([maske]) });
  })();
}

export function taslakKaydet(db: Db, id: number, islenmis: Islenmis, kaynak: string) {
  db.transaction(() => {
    const k = bekle(db, id, "ozet_bekliyor", "onay_bekliyor");
    const veri = IslenmisSema.parse(islenmis);
    db.prepare("UPDATE karar SET islenmis = ?, kaynak = ?, durum = 'onay_bekliyor' WHERE id = ?").run(
      JSON.stringify(veri),
      kaynak,
      id,
    );
    const hata = hatalar(denetle(k.metin!, veri)).length;
    kayitYaz(db, id, kaynak === "elle" ? "Elle özet başlatıldı" : "Yapay zekâ taslağı oluşturuldu", {
      aktor: kaynak === "elle" ? YONETICI : kaynak === "ornek" ? "örnek çıktı" : kaynak,
      yeni: kaynak === "elle" ? undefined : hata ? `Dayanak denetimi: ${hata} hata` : "Dayanak denetimi: hatasız",
    });
  })();
}

function duzlestir(v: Islenmis): Map<string, string> {
  const m = new Map<string, string>([
    ["Başlık", v.baslik],
    ["Konu", v.konu],
    ["Bütçe", v.butce?.tutar ?? "Belirtilmemiş"],
    ["Bütçe dayanağı", v.butce?.dayanak ?? ""],
    ["Oylama", v.oylama?.sonuc ?? "Belirtilmemiş"],
    ["Oylama dayanağı", v.oylama?.dayanak ?? ""],
    ["Mahalleler", v.mahalleler.map((x) => x.ad).join(", ")],
    ["Mahalle dayanakları", v.mahalleler.map((x) => x.dayanak).join(" | ")],
  ]);
  v.ozet.forEach((o, i) => m.set(`Özet ${i + 1}`, o.cumle).set(`Özet ${i + 1} dayanağı`, o.dayanak));
  v.etki.forEach((e, i) => m.set(`Etki ${i + 1}`, e.aciklama).set(`Etki ${i + 1} dayanağı`, e.dayanak));
  return m;
}

/** Düzeltmeyi kaydeder ve değişen her alanın eski/yeni hâlini denetim kaydına yazar. */
export function duzelt(db: Db, id: number, yeni: Islenmis): number {
  return db.transaction(() => {
    const k = bekle(db, id, "onay_bekliyor");
    const veri = IslenmisSema.parse(yeni);
    const a = duzlestir(k.islenmis!);
    const b = duzlestir(veri);
    let n = 0;
    for (const alan of new Set([...a.keys(), ...b.keys()])) {
      const eski = a.get(alan) ?? "";
      const yeniDeger = b.get(alan) ?? "";
      if (eski === yeniDeger) continue;
      kayitYaz(db, id, "Düzeltme", { alan, eski, yeni: yeniDeger });
      n++;
    }
    if (n) db.prepare("UPDATE karar SET islenmis = ? WHERE id = ?").run(JSON.stringify(veri), id);
    return n;
  })();
}

/** Yayının tek yolu: yönetici onayı + hatasız dayanak denetimi. */
export function onaylaVeYayimla(db: Db, id: number, son: Islenmis, karsilastirdi: boolean) {
  db.transaction(() => {
    if (!karsilastirdi) throw new KuralHatasi("Yayımlamak için özeti orijinal metinle karşılaştırdığınızı işaretleyin.");
    duzelt(db, id, son);
    const k = bekle(db, id, "onay_bekliyor");
    const h = hatalar(denetle(k.metin!, k.islenmis!));
    if (h.length)
      throw new KuralHatasi(`Dayanak denetimi geçmedi: ${h.map((x) => `${x.alan}: ${x.mesaj}`).join(" ")}`);
    db.prepare("UPDATE karar SET durum = 'yayinda', onay_zamani = ? WHERE id = ?").run(simdi(), id);
    kayitYaz(db, id, "Onaylandı ve yayımlandı");
  })();
}

export function yayindanKaldir(db: Db, id: number, gerekce: string) {
  db.transaction(() => {
    bekle(db, id, "yayinda");
    if (!gerekce.trim()) throw new KuralHatasi("Gerekçe yazın; denetim kaydına eklenecek.");
    db.prepare("UPDATE karar SET durum = 'onay_bekliyor', onay_zamani = NULL WHERE id = ?").run(id);
    kayitYaz(db, id, "Yayından kaldırıldı", { yeni: gerekce.trim() });
  })();
}

export function reddet(db: Db, id: number, gerekce: string) {
  db.transaction(() => {
    bekle(db, id, "maske_bekliyor", "ozet_bekliyor", "onay_bekliyor");
    if (!gerekce.trim()) throw new KuralHatasi("Gerekçe yazın; denetim kaydına eklenecek.");
    db.prepare("UPDATE karar SET durum = 'reddedildi', ham_metin = NULL WHERE id = ?").run(id);
    kayitYaz(db, id, "Reddedildi", { yeni: gerekce.trim() });
  })();
  db.pragma("wal_checkpoint(TRUNCATE)");
}
