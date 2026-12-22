import "server-only";
import { extractText, getDocumentProxy } from "unpdf";
import { KuralHatasi } from "./depo";

export const PDF_SINIRI = 5 * 1024 * 1024;

export async function pdfMetni(dosya: File): Promise<string> {
  if (dosya.size > PDF_SINIRI) throw new KuralHatasi("PDF en fazla 5 MB olabilir.");
  const veri = new Uint8Array(await dosya.arrayBuffer());
  if (new TextDecoder("latin1").decode(veri.slice(0, 5)) !== "%PDF-") throw new KuralHatasi("Dosya geçerli bir PDF değil.");
  let metin: string;
  try {
    const pdf = await getDocumentProxy(veri);
    metin = (await extractText(pdf, { mergePages: false })).text.join("\n");
  } catch {
    throw new KuralHatasi("PDF okunamadı. Dosya bozuk veya parolalı olabilir; metni elle yapıştırın.");
  }
  if (metin.trim().length < 80)
    throw new KuralHatasi("PDF içinde metin bulunamadı. Taranmış görüntü olabilir; metni elle yapıştırın.");
  return metin;
}
