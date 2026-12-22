"use server";
import { aiAyari, aiUretici } from "@/lib/ai";
import { db } from "@/lib/db";
import { KuralHatasi, yayindakiKararlar } from "@/lib/depo";
import { istemciAdresi } from "@/lib/oturum";
import { sinirAsildi } from "@/lib/sinir";
import { sor, type Yanit } from "@/lib/sor";

export type SorDurumu = { soru: string; yanit?: Yanit; hata?: string };

export async function sorEylemi(_: SorDurumu, form: FormData): Promise<SorDurumu> {
  const soru = String(form.get("soru") ?? "").trim();
  if (soru.length < 3) return { soru, hata: "Bir soru yazın." };
  if (soru.length > 300) return { soru, hata: "Soru en fazla 300 karakter olabilir." };
  if (sinirAsildi("sor", await istemciAdresi(), 10, 60_000) || sinirAsildi("sor", "herkes", 60, 60_000))
    return { soru, hata: "Çok sık soru soruldu. Bir dakika sonra yeniden deneyin." };
  try {
    return { soru, yanit: await sor(soru, yayindakiKararlar(db()), aiAyari() ? aiUretici() : null) };
  } catch (e) {
    return { soru, hata: e instanceof KuralHatasi ? e.message : "Yanıt alınamadı. Yeniden deneyin." };
  }
}
