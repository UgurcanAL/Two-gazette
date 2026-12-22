import { z } from "zod";

export const KONULAR = ["imar", "ulasim", "butce", "cevre", "sosyal_destek", "diger"] as const;
export type Konu = (typeof KONULAR)[number];

export const KONU_ADI: Record<Konu, string> = {
  imar: "İmar",
  ulasim: "Ulaşım",
  butce: "Bütçe",
  cevre: "Çevre",
  sosyal_destek: "Sosyal destek",
  diger: "Diğer",
};

export const BELIRTILMEMIS = "Belirtilmemiş";
export const BILGI_YOK = "Bu kararlarda bilgi bulamadım";

/** Yapay zekânın (veya yöneticinin) doldurduğu alanlar. Her iddia kendi dayanağını taşır. */
export const IslenmisSema = z.object({
  baslik: z.string().describe("Sade Türkçe, tarafsız, en fazla 12 kelimelik başlık"),
  konu: z.enum(KONULAR),
  ozet: z
    .array(z.object({ cumle: z.string(), dayanak: z.string() }))
    .describe("Tam 3 öğe; her öğe tek cümle ve metinden birebir kopyalanmış dayanak cümle"),
  mahalleler: z
    .array(z.object({ ad: z.string().describe("'Mahallesi' eki olmadan ad"), dayanak: z.string() }))
    .describe("Yalnızca metinde adı geçen mahalleler; yoksa boş dizi"),
  butce: z
    .object({ tutar: z.string().describe("Metindeki yazımıyla tutar"), dayanak: z.string() })
    .nullable()
    .describe("Metinde tutar yoksa null"),
  oylama: z
    .object({ sonuc: z.string().describe("Metindeki yazımıyla oylama ifadesi"), dayanak: z.string() })
    .nullable()
    .describe("Metinde oylama sonucu yoksa null"),
  etki: z
    .array(z.object({ aciklama: z.string(), dayanak: z.string() }))
    .describe("Vatandaşa etkisi; yalnızca metinde yazan sonuçlar, en fazla 3 öğe; yoksa boş dizi"),
});
export type Islenmis = z.infer<typeof IslenmisSema>;

export const BOS_ISLENMIS: Islenmis = {
  baslik: "",
  konu: "diger",
  ozet: [
    { cumle: "", dayanak: "" },
    { cumle: "", dayanak: "" },
    { cumle: "", dayanak: "" },
  ],
  mahalleler: [],
  butce: null,
  oylama: null,
  etki: [],
};

export const DURUMLAR = ["maske_bekliyor", "ozet_bekliyor", "onay_bekliyor", "yayinda", "reddedildi"] as const;
export type Durum = (typeof DURUMLAR)[number];

export const DURUM_ADI: Record<Durum, string> = {
  maske_bekliyor: "Maskeleme bekliyor",
  ozet_bekliyor: "Özet bekliyor",
  onay_bekliyor: "Onay bekliyor",
  yayinda: "Yayında",
  reddedildi: "Reddedildi",
};

export type Karar = {
  id: number;
  kararNo: string;
  tarih: string; // YYYY-AA-GG
  durum: Durum;
  /** Maskelenmemiş metin; yalnızca maskeleme onayına kadar tutulur. */
  hamMetin: string | null;
  /** Maskelenmiş metin: yayımlanan ve API'ye giden tek sürüm. */
  metin: string | null;
  islenmis: Islenmis | null;
  /** "ornek" | "elle" | model adı */
  kaynak: string | null;
  onayZamani: string | null;
};

export type YayindakiKarar = Karar & { durum: "yayinda"; metin: string; islenmis: Islenmis };

export type Kayit = {
  id: number;
  kararId: number;
  zaman: string;
  aktor: string;
  eylem: string;
  alan: string | null;
  eski: string | null;
  yeni: string | null;
};
