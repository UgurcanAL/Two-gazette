import { claudeIleCozumle, CozumlemeHatasi, demoModuMu } from "@/lib/claude";
import { demoCiktisi } from "@/lib/demo";
import { denetle } from "@/lib/denetle";
import { maskele } from "@/lib/maskele";
import { EN_FAZLA_KARAKTER } from "@/lib/metin";
import { Istek, Yanit } from "@/lib/sema";

export const runtime = "nodejs";
export const maxDuration = 300;

const yanitla = (govde: unknown, status = 200) =>
  Response.json(govde, { status, headers: { "Cache-Control": "no-store" } });
const hataYanitla = (hata: string, status: number) => yanitla({ hata }, status);

// Bu dosyada bilerek hiç günlük (log) kaydı yoktur: belge metni hatalarda bile yazılmaz.
export async function POST(istek: Request) {
  // Başka sitelerin, ziyaretçinin tarayıcısı üzerinden API bütçesini harcamasını engeller.
  const kaynak = istek.headers.get("sec-fetch-site");
  if (kaynak && kaynak !== "same-origin") return hataYanitla("İstek reddedildi.", 403);
  if (Number(istek.headers.get("content-length") ?? 0) > EN_FAZLA_KARAKTER * 6) {
    return hataYanitla("Metin çok uzun.", 413);
  }

  const govde = Istek.safeParse(await istek.json().catch(() => null));
  if (!govde.success) return hataYanitla("Metin ve gönderim onayı gerekli.", 400);
  if (govde.data.metin.length > EN_FAZLA_KARAKTER) return hataYanitla("Metin çok uzun.", 413);

  // Tarayıcıdaki maskelemeye güvenilmez; gönderimden hemen önce yeniden uygulanır.
  const belge = maskele(govde.data.metin).metin;
  if (belge.length < 40) return hataYanitla("Metin açıklanamayacak kadar kısa.", 400);

  try {
    const demo = demoModuMu();
    const cikti = demo ? demoCiktisi(belge) : await claudeIleCozumle(belge);
    if (!cikti) {
      return hataYanitla(
        "Demo modu yalnızca hazır örnek belgeleri açıklayabilir. Metin değiştirilmişse örneği yeniden seçin.",
        422,
      );
    }
    return yanitla(Yanit.parse({ mod: demo ? "demo" : "canli", sonuc: denetle(belge, cikti) }));
  } catch (hata) {
    if (hata instanceof CozumlemeHatasi) return hataYanitla(hata.kullaniciMesaji, hata.durum);
    return hataYanitla("Beklenmeyen bir hata oluştu.", 500);
  }
}
