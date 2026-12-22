import type { Islenmis } from "./tipler";

/**
 * Demo modunda onay akışını denemek için: ornekler/ornek-karar.txt metninin önceden hazırlanmış çıktısı.
 * Bilerek bir hatalı dayanak içerir (Özet 3); dayanak denetiminin yakaladığı görülsün diye.
 */
export const ORNEK_KARAR_NO = "2026/131";
export const ORNEK_CIKTI: Islenmis = {
  baslik: "Akasya Mahallesi'nde mahalle kütüphanesi kurulacak",
  konu: "diger",
  ozet: [
    {
      cumle: "Akasya Mahallesi'ndeki eski sağlık ocağı binası mahalle kütüphanesine dönüştürülecek.",
      dayanak: "Akasya Mahallesi'nde bulunan ve kullanılmayan eski sağlık ocağı binasının mahalle kütüphanesi olarak düzenlenmesine karar verilmiştir.",
    },
    {
      cumle: "Düzenleme işleri için 1.350.000 TL ayrıldı.",
      dayanak: "Düzenleme işleri için 2026 yılı bütçesinden 1.350.000 TL ödenek kullanılacaktır.",
    },
    {
      cumle: "Kütüphane haftanın altı günü açık olacak.",
      dayanak: "Kütüphane pazartesi hariç haftanın altı günü hizmet verecek.",
    },
  ],
  mahalleler: [
    {
      ad: "Akasya",
      dayanak: "Akasya Mahallesi'nde bulunan ve kullanılmayan eski sağlık ocağı binasının mahalle kütüphanesi olarak düzenlenmesine karar verilmiştir.",
    },
  ],
  butce: {
    tutar: "1.350.000 TL",
    dayanak: "Düzenleme işleri için 2026 yılı bütçesinden 1.350.000 TL ödenek kullanılacaktır.",
  },
  oylama: { sonuc: "oy birliğiyle kabul edilmiştir", dayanak: "Teklif oy birliğiyle kabul edilmiştir." },
  etki: [
    {
      aciklama: "Kütüphaneden yararlanmak ücretsiz olacak.",
      dayanak: "Kütüphane hizmetlerinden ücret alınmayacaktır.",
    },
  ],
};
