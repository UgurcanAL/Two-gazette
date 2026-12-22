"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { aiAyari, ozetle } from "@/lib/ai";
import { db } from "@/lib/db";
import * as depo from "@/lib/depo";
import { MASKE_TURLERI, type MaskeTuru } from "@/lib/maskele";
import { ORNEK_CIKTI, ORNEK_KARAR_NO } from "@/lib/ornek-karar";
import { cikisYap, girisYap, yoneticiGerekli } from "@/lib/oturum";
import { pdfMetni } from "@/lib/pdf";
import { BOS_ISLENMIS, IslenmisSema } from "@/lib/tipler";

export type Sonuc = { hata?: string; tamam?: string };

const MaskeSema = z.object({
  ifade: z.string().trim().min(2, "Maskelenecek ifade en az 2 karakter olmalı.").max(300),
  tur: z.enum(Object.keys(MASKE_TURLERI) as [MaskeTuru, ...MaskeTuru[]]),
});
const idSema = z.coerce.number().int().positive();
const al = (f: FormData, ad: string) => String(f.get(ad) ?? "");

/** Her eylem: oturum denetimi → iş → sayfaları tazele. Kural hataları kullanıcıya döner. */
async function calistir(is: () => Promise<string | void> | string | void): Promise<Sonuc> {
  await yoneticiGerekli();
  try {
    const tamam = await is();
    revalidatePath("/", "layout");
    return tamam ? { tamam } : {};
  } catch (e) {
    if (e instanceof depo.KuralHatasi) return { hata: e.message };
    if (e instanceof z.ZodError) return { hata: e.issues[0]?.message ?? "Geçersiz veri." };
    console.error("Yönetim eylemi başarısız:", e instanceof Error ? e.name : "bilinmiyor");
    return { hata: "İşlem tamamlanamadı. Yeniden deneyin." };
  }
}

export async function giris(_: Sonuc, f: FormData): Promise<Sonuc> {
  const hata = await girisYap(al(f, "parola"));
  if (hata) return { hata };
  redirect("/yonetim");
}

export async function cikis() {
  await cikisYap();
  redirect("/");
}

export async function kararEkle(_: Sonuc, f: FormData): Promise<Sonuc> {
  let id = 0;
  const s = await calistir(async () => {
    const pdf = f.get("pdf");
    const metin = pdf instanceof File && pdf.size > 0 ? await pdfMetni(pdf) : al(f, "metin");
    id = depo.kararEkle(db(), { kararNo: al(f, "kararNo"), tarih: al(f, "tarih"), metin });
  });
  if (s.hata) return s;
  redirect(`/yonetim/${id}`);
}

export const maskeOnayla = async (_: Sonuc, f: FormData) =>
  calistir(() => {
    const maskeler = z.array(MaskeSema).max(200).parse(JSON.parse(al(f, "maskeler")));
    depo.maskeOnayla(db(), idSema.parse(al(f, "id")), maskeler, f.get("kalanOnay") === "on");
    return "Maskeleme onaylandı, ham metin silindi.";
  });

export const ekMaske = async (_: Sonuc, f: FormData) =>
  calistir(() => {
    depo.ekMaske(db(), idSema.parse(al(f, "id")), MaskeSema.parse({ ifade: al(f, "ifade"), tur: al(f, "tur") }));
    return "İfade maskelendi.";
  });

export const taslakUret = async (_: Sonuc, f: FormData) =>
  calistir(async () => {
    const id = idSema.parse(al(f, "id"));
    const k = depo.kararGetir(db(), id);
    if (!k?.metin || !["ozet_bekliyor", "onay_bekliyor"].includes(k.durum))
      throw new depo.KuralHatasi("Önce maskelemeyi onaylayın.");
    const yontem = al(f, "yontem");
    if (yontem === "elle") {
      depo.taslakKaydet(db(), id, k.islenmis ?? BOS_ISLENMIS, "elle");
      return;
    }
    const ai = aiAyari();
    if (ai) depo.taslakKaydet(db(), id, await ozetle(k.metin), ai.model);
    else if (k.kararNo === ORNEK_KARAR_NO) depo.taslakKaydet(db(), id, ORNEK_CIKTI, "ornek");
    else throw new depo.KuralHatasi("Demo modunda bu karar için hazır çıktı yok. Özeti elle doldurun.");
    return "Taslak hazır. Yayımlamadan önce kontrol edin.";
  });

export const incele = async (_: Sonuc, f: FormData) =>
  calistir(() => {
    const id = idSema.parse(al(f, "id"));
    const veri = IslenmisSema.parse(JSON.parse(al(f, "veri")));
    if (al(f, "islem") === "yayimla") {
      depo.onaylaVeYayimla(db(), id, veri, f.get("karsilastirdi") === "on");
      return;
    }
    const n = depo.duzelt(db(), id, veri);
    return n ? `${n} alandaki düzeltme kaydedildi.` : "Değişiklik yok.";
  });

export const geriCek = async (_: Sonuc, f: FormData) =>
  calistir(() => {
    const id = idSema.parse(al(f, "id"));
    if (al(f, "islem") === "reddet") depo.reddet(db(), id, al(f, "gerekce"));
    else depo.yayindanKaldir(db(), id, al(f, "gerekce"));
  });
