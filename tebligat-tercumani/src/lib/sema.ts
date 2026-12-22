import { z } from "zod";
import { BIRIMLER } from "./sayi";

/** 1) Modelin üretmesi istenen, henüz GÜVENİLMEYEN çıktı. */
const ifade = z.object({ metin: z.string(), dayanak: z.string() });
const deger = z.object({ deger: z.string(), dayanak: z.string() });
const konuluDeger = z.object({ konu: z.string(), deger: z.string(), dayanak: z.string() });

export const ModelCiktisi = z.object({
  gonderenKurum: deger.nullable(),
  belgeTuru: deger.nullable(),
  ozet: z.array(ifade),
  istenenler: z.array(ifade),
  sureler: z.array(
    z.object({
      konu: z.string(),
      sayi: z.number().nullable(),
      birim: z.enum(BIRIMLER).nullable(),
      baslangic: z.enum(["teblig", "diger"]),
      sabitTarih: z.string().nullable(),
      dayanak: z.string(),
    }),
  ),
  basvuruYerleri: z.array(konuluDeger),
  tutarlar: z.array(konuluDeger),
  terimler: z.array(z.object({ terim: z.string(), aciklama: z.string(), dayanak: z.string() })),
});
export type ModelCiktisi = z.infer<typeof ModelCiktisi>;

/** 2) Dayanak denetiminden geçmiş, ekranda gösterilebilir sonuç. */
export const DURUMLAR = ["bulundu", "belirtilmemis", "dogrulanamadi"] as const;
const alan = <T extends z.ZodType>(oge: T) =>
  z.object({ durum: z.enum(DURUMLAR), ogeler: z.array(oge) });

const SureOgesi = z.discriminatedUnion("tur", [
  z.object({
    tur: z.literal("sureli"),
    konu: z.string(),
    sayi: z.number().int().positive(),
    birim: z.enum(BIRIMLER),
    /** Yalnızca dayanak cümle süreyi tebliğe bağlıyorsa true; aksi hâlde tarih hesaplanmaz. */
    tebligdenBaslar: z.boolean(),
    dayanak: z.string(),
  }),
  z.object({
    tur: z.literal("sabit"),
    konu: z.string(),
    tarih: z.string(),
    dayanak: z.string(),
  }),
]);
export type SureOgesi = z.infer<typeof SureOgesi>;

export const Sonuc = z.object({
  gonderenKurum: alan(deger),
  belgeTuru: alan(deger),
  ozet: alan(ifade),
  istenenler: alan(ifade),
  sureler: alan(SureOgesi),
  basvuruYerleri: alan(konuluDeger),
  tutarlar: alan(konuluDeger),
  terimler: alan(z.object({ terim: z.string(), aciklama: z.string(), dayanak: z.string() })),
  /** Denetimden geçemediği için gösterilmeyen bilgi sayısı. */
  elenen: z.number().int().nonnegative(),
  /** Süre gösterilemedi ama belgede süreye benzeyen bir ifade var. */
  sureUyarisi: z.boolean(),
});
export type Sonuc = z.infer<typeof Sonuc>;

export const Istek = z.object({ metin: z.string(), onay: z.literal(true) }).strict();

export const Yanit = z.object({ mod: z.enum(["demo", "canli"]), sonuc: Sonuc });
export type Yanit = z.infer<typeof Yanit>;
