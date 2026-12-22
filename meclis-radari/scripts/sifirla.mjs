/** Yerel veri tabanını siler; uygulama bir sonraki açılışta 15 kurgusal kararı yeniden yükler. */
import { rmSync } from "node:fs";
import { resolve } from "node:path";
const yol = resolve(process.env.DATABASE_PATH || "data/meclis.db");
if (!yol.endsWith(".db")) throw new Error(`Beklenmeyen veri tabanı yolu: ${yol}`);
for (const ek of ["", "-wal", "-shm"]) rmSync(yol + ek, { force: true });
console.log(`Silindi: ${yol}. Uygulama açılınca örnek veriler yeniden yüklenecek.`);
