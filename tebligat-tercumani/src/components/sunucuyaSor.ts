import { Yanit } from "@/lib/sema";

export async function sunucuyaSor(metin: string, iptal: AbortSignal): Promise<Yanit> {
  let r: Response;
  try {
    r = await fetch("/api/acikla", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ metin, onay: true }),
      signal: iptal,
    });
  } catch {
    throw new Error("Bağlantı kurulamadı. İnternetinizi kontrol edin.");
  }
  const govde = await r.json().catch(() => null);
  if (!r.ok) throw new Error(govde?.hata ?? "Sunucu yanıt vermedi. Yeniden deneyin.");
  const y = Yanit.safeParse(govde);
  if (!y.success) throw new Error("Yanıt beklenen biçimde gelmedi. Yeniden deneyin.");
  return y.data;
}
