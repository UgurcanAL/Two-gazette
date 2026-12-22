import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { sinirAsildi } from "./sinir";

const CEREZ = "mr_oturum";
const SURE_SN = 8 * 60 * 60;

const parola = () => process.env.ADMIN_PASSWORD || "";
export const yonetimAcik = () => parola().length > 0;

const ozetle = (s: string) => createHash("sha256").update(s).digest();
export const parolaDogru = (girilen: string) => yonetimAcik() && timingSafeEqual(ozetle(girilen), ozetle(parola()));

/** İmza anahtarı paroladan türetilir: parola değişince açık oturumlar da düşer. */
const imzala = (veri: string) => createHmac("sha256", `meclis-radari:${parola()}`).update(veri).digest("hex");

export function jetonUret(simdi = Date.now()): string {
  const bitis = String(simdi + SURE_SN * 1000);
  return `${bitis}.${imzala(bitis)}`;
}

export function jetonGecerli(jeton: string | undefined, simdi = Date.now()): boolean {
  if (!yonetimAcik() || !jeton) return false;
  const [bitis, imza = ""] = jeton.split(".");
  return timingSafeEqual(ozetle(imza), ozetle(imzala(bitis))) && Number(bitis) > simdi;
}

export const yoneticiMi = async () => jetonGecerli((await cookies()).get(CEREZ)?.value);

/** Her yönetim sayfası ve sunucu eylemi önce bunu çağırır. */
export async function yoneticiGerekli() {
  if (!(await yoneticiMi())) redirect("/yonetim/giris");
}

export async function istemciAdresi() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || "yerel";
}

export async function girisYap(girilen: string): Promise<string | null> {
  if (!yonetimAcik()) return "Yönetim kapalı: .env dosyasında ADMIN_PASSWORD tanımlayın.";
  if (sinirAsildi("giris", await istemciAdresi(), 8, 5 * 60_000)) return "Çok fazla deneme. Beş dakika sonra yeniden deneyin.";
  if (!parolaDogru(girilen)) return "Parola yanlış.";
  (await cookies()).set(CEREZ, jetonUret(), {
    httpOnly: true,
    sameSite: "strict",
    secure: (await headers()).get("x-forwarded-proto") === "https",
    path: "/",
    maxAge: SURE_SN,
  });
  return null;
}

export const cikisYap = async () => void (await cookies()).delete(CEREZ);
