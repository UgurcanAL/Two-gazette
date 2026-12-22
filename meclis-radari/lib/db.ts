import "server-only";
import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { tohumla } from "./tohum";

export type Db = Database.Database;

export function dbKur(yol: string): Db {
  if (yol !== ":memory:") mkdirSync(dirname(yol), { recursive: true });
  const db = new Database(yol);
  db.pragma("busy_timeout = 5000");
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  // Maskeleme sonrası silinen ham metin dosyada artık olarak kalmasın.
  db.pragma("secure_delete = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS karar (
      id INTEGER PRIMARY KEY,
      karar_no TEXT NOT NULL,
      tarih TEXT NOT NULL,
      durum TEXT NOT NULL CHECK (durum IN ('maske_bekliyor','ozet_bekliyor','onay_bekliyor','yayinda','reddedildi')),
      ham_metin TEXT,
      metin TEXT,
      islenmis TEXT,
      kaynak TEXT,
      onay_zamani TEXT,
      CHECK (durum = 'maske_bekliyor' OR ham_metin IS NULL),
      CHECK (durum <> 'yayinda' OR (metin IS NOT NULL AND islenmis IS NOT NULL AND onay_zamani IS NOT NULL))
    );
    -- Reddedilen kayıt, aynı kararın düzgün metinle yeniden eklenmesini engellemesin.
    CREATE UNIQUE INDEX IF NOT EXISTS karar_no_tek ON karar(karar_no) WHERE durum <> 'reddedildi';
    CREATE TABLE IF NOT EXISTS denetim_kaydi (
      id INTEGER PRIMARY KEY,
      karar_id INTEGER NOT NULL REFERENCES karar(id),
      zaman TEXT NOT NULL,
      aktor TEXT NOT NULL,
      eylem TEXT NOT NULL,
      alan TEXT,
      eski TEXT,
      yeni TEXT
    );
    CREATE TRIGGER IF NOT EXISTS kayit_degismez BEFORE UPDATE ON denetim_kaydi
      BEGIN SELECT RAISE(ABORT, 'Denetim kaydı değiştirilemez'); END;
    CREATE TRIGGER IF NOT EXISTS kayit_silinmez BEFORE DELETE ON denetim_kaydi
      BEGIN SELECT RAISE(ABORT, 'Denetim kaydı silinemez'); END;
  `);
  return db;
}

const kuresel = globalThis as unknown as { __meclisDb?: Db };

export function db(): Db {
  if (!kuresel.__meclisDb) {
    const d = dbKur(resolve(/* turbopackIgnore: true */ process.cwd(), process.env.DATABASE_PATH || "data/meclis.db"));
    tohumla(d);
    kuresel.__meclisDb = d;
  }
  return kuresel.__meclisDb;
}
