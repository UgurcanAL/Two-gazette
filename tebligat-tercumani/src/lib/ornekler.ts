/**
 * Bütün belgeler KURGUSALDIR. Kurum, kişi, plaka, numara ve tutarlar uydurmadır; mevzuata
 * ilişkin ifadeler de gerçek kuralların kaynağı olarak kullanılmamalıdır.
 * TC kimlik numarası sağlaması tutmayan, IBAN ise sıfırlardan oluşan geçersiz değerlerdir.
 */
export type Ornek = { id: string; ad: string; aciklama: string; metin: string };

const BASLIK = "KURGUSAL ÖRNEK BELGE – RESMÎ GEÇERLİLİĞİ YOKTUR";
const SON = "Bu belge üniversite dersi için hazırlanmıştır. KURGUSALDIR.";

export const ORNEKLER: Ornek[] = [
  {
    id: "trafik",
    ad: "Trafik cezası",
    aciklama: "İki ayrı süre: ödeme ve başvuru",
    metin: `${BASLIK}

ÖRNEKKENT TRAFİK DENETLEME ŞUBE MÜDÜRLÜĞÜ
TRAFİK İDARİ PARA CEZASI KARAR TUTANAĞI

Tutanak No: KRG-2026-0001
Düzenleme Tarihi: 02.11.2026
Sayın Deniz Örnek
T.C. Kimlik No: 12345678901
Telefon: 0555 000 00 00
Plaka: 00 KRG 001

Adınıza kayıtlı aracın 28.10.2026 tarihinde Kurgu Caddesi üzerinde hız sınırını aştığı tespit edilmiştir.
Bu nedenle hakkınızda 2.400,00 TL idari para cezası uygulanmıştır.
Cezanın, tebliğ tarihinden itibaren bir ay içinde Örnekkent Vergi Dairesi veznelerine ödenmesi gerekmektedir.
Bu süre içinde yapılan ödemelerde 600,00 TL peşin ödeme indirimi uygulanır.
Karara karşı, tebliğ tarihinden itibaren 15 gün içinde Örnekkent Sulh Ceza Hâkimliğine başvurulabilir.
Süresinde ödenmeyen cezalara gecikme zammı uygulanır.

${SON}`,
  },
  {
    id: "vergi",
    ad: "Vergi ihbarnamesi",
    aciklama: "Yazıyla ve rakamla yazılmış süre, IBAN",
    metin: `${BASLIK}

ÖRNEKKENT KURGU VERGİ DAİRESİ MÜDÜRLÜĞÜ
VERGİ/CEZA İHBARNAMESİ

İhbarname No: KRG-VD-2026-0042
Tarih: 05.11.2026
Sayın Deniz Örnek
T.C. Kimlik No: 12345678901
E-posta: deniz.ornek@example.com

2025 yılı kira gelirinizi beyan etmediğiniz tespit edilmiştir.
Bu nedenle adınıza 8.750,00 TL gelir vergisi tarh edilmiş ve 8.750,00 TL vergi ziyaı cezası kesilmiştir.
Bu ihbarnameye karşı tebliğ tarihinden itibaren otuz (30) gün içinde Örnekkent Vergi Mahkemesinde dava açılabilir.
Aynı süre içinde Müdürlüğümüze dilekçe ile başvurularak uzlaşma talep edilebilir.
Ödemeler, TR00 0000 0000 0000 0000 0000 00 numaralı hesaba ihbarname numarası yazılarak yapılabilir.

${SON}`,
  },
  {
    id: "sgk",
    ad: "SGK borç bildirimi",
    aciklama: "Prim borcu, ödeme ve itiraz süreleri",
    metin: `${BASLIK}

ÖRNEKKENT SOSYAL GÜVENLİK MERKEZİ
PRİM BORCU BİLDİRİMİ

Sayı: KRG-SGM-2026-0315
Tarih: 09.11.2026
Sayın Deniz Örnek
T.C. Kimlik No: 12345678901
Telefon: +90 555 000 00 00

Kayıtlarımızda 2026 yılı Temmuz ve Ağustos aylarına ait 6.320,50 TL sigorta prim borcunuz bulunmaktadır.
Borcun, bu yazının tebliğinden itibaren 1 ay içinde anlaşmalı bankalara ödenmesi gerekmektedir.
Borca itiraz etmek isterseniz, tebliğ tarihinden itibaren 15 gün içinde Örnekkent Sosyal Güvenlik Merkezine yazılı olarak başvurabilirsiniz.
İtiraz dilekçesine varsa ödeme dekontlarının eklenmesi gerekir.
Ödenmeyen prim borçları için icra takibi başlatılabilir.

${SON}`,
  },
  {
    id: "belediye",
    ad: "Belediye yazısı",
    aciklama: "İş günüyle verilen süre ve sabit tarih",
    metin: `${BASLIK}

ÖRNEKKENT BELEDİYESİ ZABITA MÜDÜRLÜĞÜ
KALDIRIM İŞGALİ UYARI YAZISI

Sayı: KRG-ZBT-2026-0108
Tarih: 12.11.2026
Sayın Deniz Örnek
Adres: Kurgu Mahallesi, Hayal Sokak No: 0, Örnekkent
İletişim: zabita@example.com

İşyerinizin önündeki kaldırıma izinsiz masa ve sandalye konulduğu görülmüştür.
Masa ve sandalyelerin, yazının tebliğ tarihinden itibaren 7 iş günü içinde kaldırılması gerekmektedir.
Kaldırılmaması hâlinde 3.100,00 TL idari para cezası uygulanacaktır.
Kaldırım kullanım izni almak isteyenler 31.12.2026 tarihine kadar Emlak ve İstimlak Müdürlüğüne başvurabilir.
Başvuruda işyeri ruhsatının ve vaziyet planının sunulması zorunludur.

${SON}`,
  },
  {
    id: "suresiz",
    ad: "Süresi belirtilmemiş yazı",
    aciklama: "Belgede süre ve tutar yok",
    metin: `${BASLIK}

ÖRNEKKENT SOSYAL YARDIMLAŞMA BİRİMİ
EKSİK EVRAK BİLDİRİMİ

Sayı: KRG-SYB-2026-0077
Tarih: 16.11.2026
Sayın Deniz Örnek
Telefon: 0555 000 00 00

Yakacak yardımı başvurunuz incelenmiş ve başvuru dosyanızda eksik evrak bulunduğu anlaşılmıştır.
Hane halkı gelir beyanının ve güncel ikametgâh belgesinin Birimimize teslim edilmesi gerekmektedir.
Eksik evrak tamamlanıncaya kadar başvurunuz değerlendirmeye alınamayacaktır.
Evrakın en kısa sürede iletilmesi rica olunur.

${SON}`,
  },
];
