export const EN_BUYUK_PDF = 10 * 1024 * 1024;
const EN_FAZLA_SAYFA = 20;

/** PDF metnini tarayıcıda çıkarır; dosya hiçbir sunucuya gönderilmez. Hata mesajları kullanıcıya gösterilir. */
export async function pdfMetni(dosya: File): Promise<string> {
  if (dosya.size > EN_BUYUK_PDF) throw new Error("Dosya 10 MB'tan büyük. Metni kopyalayıp yapıştırın.");
  const { extractText, getDocumentProxy } = await import("unpdf");

  let pdf;
  try {
    pdf = await getDocumentProxy(new Uint8Array(await dosya.arrayBuffer()));
  } catch {
    throw new Error("Dosya açılamadı. Bozuk, şifreli veya PDF dışında bir dosya olabilir.");
  }
  try {
    if (pdf.numPages > EN_FAZLA_SAYFA) throw new Error(`PDF en fazla ${EN_FAZLA_SAYFA} sayfa olabilir.`);
    const { text } = await extractText(pdf, { mergePages: true });
    if (text.replace(/\s/g, "").length < 40) {
      throw new Error("PDF'de okunabilir metin yok. Taranmış görüntü olabilir; metni elle yazın veya yapıştırın.");
    }
    return text;
  } finally {
    await pdf.loadingTask.destroy();
  }
}
