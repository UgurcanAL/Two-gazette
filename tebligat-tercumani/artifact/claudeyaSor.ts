import { z } from "zod";
import type { Cozumleyici } from "@/components/Uygulama";
import { demoCiktisi } from "@/lib/demo";
import { denetle } from "@/lib/denetle";
import { belgeMesaji, SISTEM } from "@/lib/istem";
import { maskele } from "@/lib/maskele";
import { ModelCiktisi } from "@/lib/sema";

/** claude.ai'nin sayfaya verdiği "sample" yetkisi; yalnızca kullanılan bölümü. */
export type Sample = {
  json(girdi: string, secenek: { signal: AbortSignal; cache: false }): Promise<unknown>;
};

const HATALAR: Record<string, string> = {
  not_granted: "Claude kullanımına izin verilmedi. Hazır örnekleri yine deneyebilirsiniz.",
  sampling_disabled: "Bu hesapta sayfalar Claude'u kullanamıyor. Hazır örnekleri deneyebilirsiniz.",
  rate_limited: "Claude kullanım sınırına ulaşıldı. Bir süre sonra yeniden deneyin.",
  session_expired: "Claude oturumunuz kapanmış. Yeniden giriş yapın.",
  refused: "Claude bu metni işlemeyi reddetti.",
  invalid_json: "Yanıt beklenen biçimde gelmedi. Yeniden deneyin.",
};

const BICIM = `Yanıtın yalnızca aşağıdaki JSON şemasına uyan tek bir JSON nesnesi olsun. Bütün alanlar zorunludur; bilgi yoksa null veya boş dizi kullan.
${JSON.stringify(z.toJSONSchema(ModelCiktisi))}`;

/** Hazır örnekleri demo sonucuyla, diğer metinleri görüntüleyenin Claude hesabıyla açıklar. */
export const claudeyaSor =
  (sampleSozu: Promise<Sample | null>): Cozumleyici =>
  async (metin, iptal) => {
    const belge = maskele(metin).metin;
    const hazir = demoCiktisi(belge);
    if (hazir) return { mod: "demo", sonuc: denetle(belge, hazir) };

    const sample = await sampleSozu;
    if (!sample) {
      throw new Error("Claude'a bu görünümde ulaşılamıyor. Sayfayı claude.ai'de giriş yaparak açın veya hazır örnekleri deneyin.");
    }
    let ham: unknown;
    try {
      // cache: false -> yanıt tarayıcıda saklanmaz.
      ham = await sample.json(`${SISTEM}\n\n${BICIM}\n\n${belgeMesaji(belge)}`, { signal: iptal, cache: false });
    } catch (hata) {
      const kod = (hata as { code?: string } | null)?.code ?? "";
      throw new Error(HATALAR[kod] ?? "Claude'dan yanıt alınamadı. Yeniden deneyin.");
    }
    const cikti = ModelCiktisi.safeParse(ham);
    if (!cikti.success) throw new Error(HATALAR.invalid_json);
    return { mod: "canli", sonuc: denetle(belge, cikti.data) };
  };
