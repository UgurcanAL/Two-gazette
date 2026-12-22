import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { belgeMesaji, SISTEM } from "./istem";
import { ModelCiktisi } from "./sema";

export const demoModuMu = () => !process.env.ANTHROPIC_API_KEY?.trim();

/** Kullanıcıya gösterilebilir hata. İçinde belge metni veya API yanıtı bulunmaz. */
export class CozumlemeHatasi extends Error {
  constructor(public readonly kullaniciMesaji: string, public readonly durum: number) {
    super(kullaniciMesaji);
  }
}

/** `belge` maskelenmiş olmalıdır. Belge veya yanıt hiçbir yere yazılmaz. */
export async function claudeIleCozumle(belge: string): Promise<ModelCiktisi> {
  const model = process.env.ANTHROPIC_MODEL?.trim();
  if (!model) {
    throw new CozumlemeHatasi("Sunucu ayarı eksik: ANTHROPIC_MODEL tanımlanmamış.", 500);
  }

  // logLevel "off": SDK, hata ayıklama ortam değişkeni açık olsa bile istek gövdesini yazmaz.
  const istemci = new Anthropic({ logLevel: "off", timeout: 120_000, maxRetries: 1 });

  let yanit;
  try {
    yanit = await istemci.messages.parse({
      model,
      max_tokens: 16_000,
      system: SISTEM,
      output_config: { effort: "medium", format: zodOutputFormat(ModelCiktisi) },
      messages: [{ role: "user", content: belgeMesaji(belge) }],
    });
  } catch (hata) {
    if (hata instanceof Anthropic.AuthenticationError || hata instanceof Anthropic.PermissionDeniedError) {
      throw new CozumlemeHatasi("Yapay zekâ servisinin anahtarı geçersiz veya yetkisiz.", 502);
    }
    if (hata instanceof Anthropic.NotFoundError) {
      throw new CozumlemeHatasi("ANTHROPIC_MODEL ile verilen model bulunamadı.", 502);
    }
    if (hata instanceof Anthropic.RateLimitError) {
      throw new CozumlemeHatasi("Servis şu anda yoğun. Biraz sonra yeniden deneyin.", 503);
    }
    if (hata instanceof Anthropic.APIConnectionError) {
      throw new CozumlemeHatasi("Yapay zekâ servisine ulaşılamadı. Yeniden deneyin.", 504);
    }
    if (hata instanceof Anthropic.APIError) {
      throw new CozumlemeHatasi("Yapay zekâ servisi isteği işleyemedi.", 502);
    }
    // Şemaya uymayan veya yarım kalan JSON
    throw new CozumlemeHatasi("Yanıt beklenen biçimde gelmedi. Yeniden deneyin.", 502);
  }

  if (yanit.stop_reason === "refusal") {
    throw new CozumlemeHatasi("Yapay zekâ servisi bu metni işlemeyi reddetti.", 422);
  }
  if (yanit.stop_reason !== "end_turn" || !yanit.parsed_output) {
    throw new CozumlemeHatasi("Yanıt tamamlanamadı. Yeniden deneyin.", 502);
  }
  return yanit.parsed_output;
}
