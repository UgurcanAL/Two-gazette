import type { Db } from "./db";
import { kayitYaz } from "./depo";
import { TOHUM } from "./tohum-veri";

/** Boş veri tabanına kurgusal kararları yükler. */
export function tohumla(db: Db) {
  db.transaction(() => {
    if (db.prepare("SELECT 1 FROM karar LIMIT 1").get()) return;
    const ekle = db.prepare(
      "INSERT INTO karar (karar_no, tarih, durum, metin, islenmis, kaynak, onay_zamani) VALUES (?, ?, 'yayinda', ?, ?, 'ornek', ?)",
    );
    for (const k of TOHUM) {
      const zaman = `${k.tarih}T12:00:00.000Z`;
      const id = Number(ekle.run(k.kararNo, k.tarih, k.metin, JSON.stringify(k.islenmis), zaman).lastInsertRowid);
      kayitYaz(db, id, "Kurgusal örnek kayıt yüklendi", { aktor: "kurulum", zaman });
    }
  }).immediate();
}
