import "server-only";
import type { ModelCiktisi } from "./sema";
import { GIZLI, maskele } from "./maskele";
import { bosluklariSadelestir } from "./metin";
import { ORNEKLER } from "./ornekler";

/** Elle yazılmış sonuçlar. Canlı çıktıyla aynı dayanak denetiminden geçirilirler. */
export const DEMO_CIKTILARI: Record<string, ModelCiktisi> = {
  trafik: {
    gonderenKurum: {
      deger: "Örnekkent Trafik Denetleme Şube Müdürlüğü",
      dayanak: "ÖRNEKKENT TRAFİK DENETLEME ŞUBE MÜDÜRLÜĞÜ",
    },
    belgeTuru: {
      deger: "Trafik para cezası tutanağı",
      dayanak: "TRAFİK İDARİ PARA CEZASI KARAR TUTANAĞI",
    },
    ozet: [
      {
        metin: "Aracınızın 28.10.2026 tarihinde hız sınırını aştığı yazıyor.",
        dayanak:
          "Adınıza kayıtlı aracın 28.10.2026 tarihinde Kurgu Caddesi üzerinde hız sınırını aştığı tespit edilmiştir.",
      },
      {
        metin: "Bu yüzden size 2.400,00 TL para cezası verilmiş.",
        dayanak: "Bu nedenle hakkınızda 2.400,00 TL idari para cezası uygulanmıştır.",
      },
      {
        metin: "Cezayı, yazı size ulaştıktan sonra bir ay içinde ödemeniz isteniyor.",
        dayanak:
          "Cezanın, tebliğ tarihinden itibaren bir ay içinde Örnekkent Vergi Dairesi veznelerine ödenmesi gerekmektedir.",
      },
      {
        metin: "Karara karşı 15 gün içinde başvuru yolu da açık.",
        dayanak:
          "Karara karşı, tebliğ tarihinden itibaren 15 gün içinde Örnekkent Sulh Ceza Hâkimliğine başvurulabilir.",
      },
    ],
    istenenler: [
      {
        metin: "Cezayı bir ay içinde Örnekkent Vergi Dairesi veznelerine ödemek.",
        dayanak:
          "Cezanın, tebliğ tarihinden itibaren bir ay içinde Örnekkent Vergi Dairesi veznelerine ödenmesi gerekmektedir.",
      },
    ],
    sureler: [
      {
        konu: "Cezayı ödeme", sayi: 1, birim: "ay", baslangic: "teblig", sabitTarih: null,
        dayanak:
          "Cezanın, tebliğ tarihinden itibaren bir ay içinde Örnekkent Vergi Dairesi veznelerine ödenmesi gerekmektedir.",
      },
      {
        konu: "Karara karşı başvuru", sayi: 15, birim: "gun", baslangic: "teblig", sabitTarih: null,
        dayanak:
          "Karara karşı, tebliğ tarihinden itibaren 15 gün içinde Örnekkent Sulh Ceza Hâkimliğine başvurulabilir.",
      },
    ],
    basvuruYerleri: [
      {
        konu: "Ödeme", deger: "Örnekkent Vergi Dairesi",
        dayanak:
          "Cezanın, tebliğ tarihinden itibaren bir ay içinde Örnekkent Vergi Dairesi veznelerine ödenmesi gerekmektedir.",
      },
      {
        konu: "Karara karşı başvuru", deger: "Örnekkent Sulh Ceza Hâkimliği",
        dayanak:
          "Karara karşı, tebliğ tarihinden itibaren 15 gün içinde Örnekkent Sulh Ceza Hâkimliğine başvurulabilir.",
      },
    ],
    tutarlar: [
      {
        konu: "Para cezası", deger: "2.400,00 TL",
        dayanak: "Bu nedenle hakkınızda 2.400,00 TL idari para cezası uygulanmıştır.",
      },
      {
        konu: "Süresinde ödeme indirimi", deger: "600,00 TL",
        dayanak: "Bu süre içinde yapılan ödemelerde 600,00 TL peşin ödeme indirimi uygulanır.",
      },
    ],
    terimler: [
      {
        terim: "Tebliğ", aciklama: "Resmî yazının size usulüne göre ulaştırılması.",
        dayanak:
          "Cezanın, tebliğ tarihinden itibaren bir ay içinde Örnekkent Vergi Dairesi veznelerine ödenmesi gerekmektedir.",
      },
      {
        terim: "İdari para cezası", aciklama: "Bir kamu kurumunun kestiği para cezası.",
        dayanak: "Bu nedenle hakkınızda 2.400,00 TL idari para cezası uygulanmıştır.",
      },
      {
        terim: "Gecikme zammı", aciklama: "Zamanında ödenmeyen borca eklenen ek tutar.",
        dayanak: "Süresinde ödenmeyen cezalara gecikme zammı uygulanır.",
      },
    ],
  },
  vergi: {
    gonderenKurum: {
      deger: "Örnekkent Kurgu Vergi Dairesi Müdürlüğü",
      dayanak: "ÖRNEKKENT KURGU VERGİ DAİRESİ MÜDÜRLÜĞÜ",
    },
    belgeTuru: { deger: "Vergi ve ceza ihbarnamesi", dayanak: "VERGİ/CEZA İHBARNAMESİ" },
    ozet: [
      {
        metin: "Yazıda, 2025 yılı kira gelirinizi bildirmediğiniz belirtiliyor.",
        dayanak: "2025 yılı kira gelirinizi beyan etmediğiniz tespit edilmiştir.",
      },
      {
        metin: "Sizden 8.750,00 TL gelir vergisi ve ayrıca 8.750,00 TL ceza isteniyor.",
        dayanak:
          "Bu nedenle adınıza 8.750,00 TL gelir vergisi tarh edilmiş ve 8.750,00 TL vergi ziyaı cezası kesilmiştir.",
      },
      {
        metin: "Yazı size ulaştıktan sonra 30 gün içinde dava açılabileceği yazıyor.",
        dayanak:
          "Bu ihbarnameye karşı tebliğ tarihinden itibaren otuz (30) gün içinde Örnekkent Vergi Mahkemesinde dava açılabilir.",
      },
      {
        metin: "Aynı süre içinde kurumla uzlaşma da istenebiliyor.",
        dayanak:
          "Aynı süre içinde Müdürlüğümüze dilekçe ile başvurularak uzlaşma talep edilebilir.",
      },
    ],
    istenenler: [
      {
        metin: "Ödeme yapılacaksa açıklamaya ihbarname numarasını yazmak.",
        dayanak:
          "Ödemeler, [IBAN] numaralı hesaba ihbarname numarası yazılarak yapılabilir.",
      },
      {
        metin: "Uzlaşma istenecekse Müdürlüğe dilekçe vermek.",
        dayanak:
          "Aynı süre içinde Müdürlüğümüze dilekçe ile başvurularak uzlaşma talep edilebilir.",
      },
    ],
    sureler: [
      {
        konu: "Dava açma", sayi: 30, birim: "gun", baslangic: "teblig", sabitTarih: null,
        dayanak:
          "Bu ihbarnameye karşı tebliğ tarihinden itibaren otuz (30) gün içinde Örnekkent Vergi Mahkemesinde dava açılabilir.",
      },
    ],
    basvuruYerleri: [
      {
        konu: "Dava açma", deger: "Örnekkent Vergi Mahkemesi",
        dayanak:
          "Bu ihbarnameye karşı tebliğ tarihinden itibaren otuz (30) gün içinde Örnekkent Vergi Mahkemesinde dava açılabilir.",
      },
    ],
    tutarlar: [
      {
        konu: "Gelir vergisi", deger: "8.750,00 TL",
        dayanak:
          "Bu nedenle adınıza 8.750,00 TL gelir vergisi tarh edilmiş ve 8.750,00 TL vergi ziyaı cezası kesilmiştir.",
      },
      {
        konu: "Vergi ziyaı cezası", deger: "8.750,00 TL",
        dayanak:
          "Bu nedenle adınıza 8.750,00 TL gelir vergisi tarh edilmiş ve 8.750,00 TL vergi ziyaı cezası kesilmiştir.",
      },
    ],
    terimler: [
      {
        terim: "Tarh", aciklama: "Ödenecek vergi tutarının kurumca hesaplanması.",
        dayanak:
          "Bu nedenle adınıza 8.750,00 TL gelir vergisi tarh edilmiş ve 8.750,00 TL vergi ziyaı cezası kesilmiştir.",
      },
      {
        terim: "Vergi ziyaı", aciklama: "Verginin zamanında bildirilmemesi yüzünden eksik veya geç alınması.",
        dayanak:
          "Bu nedenle adınıza 8.750,00 TL gelir vergisi tarh edilmiş ve 8.750,00 TL vergi ziyaı cezası kesilmiştir.",
      },
      {
        terim: "Uzlaşma", aciklama: "Borç hakkında kurumla görüşüp anlaşmaya çalışma yolu.",
        dayanak:
          "Aynı süre içinde Müdürlüğümüze dilekçe ile başvurularak uzlaşma talep edilebilir.",
      },
    ],
  },
  sgk: {
    gonderenKurum: {
      deger: "Örnekkent Sosyal Güvenlik Merkezi",
      dayanak: "ÖRNEKKENT SOSYAL GÜVENLİK MERKEZİ",
    },
    belgeTuru: { deger: "Prim borcu bildirimi", dayanak: "PRİM BORCU BİLDİRİMİ" },
    ozet: [
      {
        metin: "Yazıda, 2026 yılı Temmuz ve Ağustos aylarından 6.320,50 TL prim borcunuz olduğu belirtiliyor.",
        dayanak:
          "Kayıtlarımızda 2026 yılı Temmuz ve Ağustos aylarına ait 6.320,50 TL sigorta prim borcunuz bulunmaktadır.",
      },
      {
        metin: "Borcu, yazı size ulaştıktan sonra 1 ay içinde ödemeniz isteniyor.",
        dayanak:
          "Borcun, bu yazının tebliğinden itibaren 1 ay içinde anlaşmalı bankalara ödenmesi gerekmektedir.",
      },
      {
        metin: "Borca katılmıyorsanız 15 gün içinde yazılı itiraz yolu var.",
        dayanak:
          "Borca itiraz etmek isterseniz, tebliğ tarihinden itibaren 15 gün içinde Örnekkent Sosyal Güvenlik Merkezine yazılı olarak başvurabilirsiniz.",
      },
      {
        metin: "Borç ödenmezse icra takibi başlatılabileceği yazıyor.",
        dayanak: "Ödenmeyen prim borçları için icra takibi başlatılabilir.",
      },
    ],
    istenenler: [
      {
        metin: "Borcu 1 ay içinde anlaşmalı bir bankaya ödemek.",
        dayanak:
          "Borcun, bu yazının tebliğinden itibaren 1 ay içinde anlaşmalı bankalara ödenmesi gerekmektedir.",
      },
      {
        metin: "İtiraz edilecekse varsa ödeme dekontlarını dilekçeye eklemek.",
        dayanak: "İtiraz dilekçesine varsa ödeme dekontlarının eklenmesi gerekir.",
      },
    ],
    sureler: [
      {
        konu: "Borcu ödeme", sayi: 1, birim: "ay", baslangic: "teblig", sabitTarih: null,
        dayanak:
          "Borcun, bu yazının tebliğinden itibaren 1 ay içinde anlaşmalı bankalara ödenmesi gerekmektedir.",
      },
      {
        konu: "Borca itiraz", sayi: 15, birim: "gun", baslangic: "teblig", sabitTarih: null,
        dayanak:
          "Borca itiraz etmek isterseniz, tebliğ tarihinden itibaren 15 gün içinde Örnekkent Sosyal Güvenlik Merkezine yazılı olarak başvurabilirsiniz.",
      },
    ],
    basvuruYerleri: [
      {
        konu: "Ödeme", deger: "anlaşmalı bankalar",
        dayanak:
          "Borcun, bu yazının tebliğinden itibaren 1 ay içinde anlaşmalı bankalara ödenmesi gerekmektedir.",
      },
      {
        konu: "Borca itiraz", deger: "Örnekkent Sosyal Güvenlik Merkezi",
        dayanak:
          "Borca itiraz etmek isterseniz, tebliğ tarihinden itibaren 15 gün içinde Örnekkent Sosyal Güvenlik Merkezine yazılı olarak başvurabilirsiniz.",
      },
    ],
    tutarlar: [
      {
        konu: "Prim borcu", deger: "6.320,50 TL",
        dayanak:
          "Kayıtlarımızda 2026 yılı Temmuz ve Ağustos aylarına ait 6.320,50 TL sigorta prim borcunuz bulunmaktadır.",
      },
    ],
    terimler: [
      {
        terim: "Prim", aciklama: "Sosyal güvence için düzenli ödenen para.",
        dayanak:
          "Kayıtlarımızda 2026 yılı Temmuz ve Ağustos aylarına ait 6.320,50 TL sigorta prim borcunuz bulunmaktadır.",
      },
      {
        terim: "İcra takibi", aciklama: "Ödenmeyen borcun resmî yolla tahsil edilmeye çalışılması.",
        dayanak: "Ödenmeyen prim borçları için icra takibi başlatılabilir.",
      },
    ],
  },
  belediye: {
    gonderenKurum: {
      deger: "Örnekkent Belediyesi Zabıta Müdürlüğü",
      dayanak: "ÖRNEKKENT BELEDİYESİ ZABITA MÜDÜRLÜĞÜ",
    },
    belgeTuru: { deger: "Kaldırım işgali uyarısı", dayanak: "KALDIRIM İŞGALİ UYARI YAZISI" },
    ozet: [
      {
        metin: "İşyerinizin önündeki kaldırıma izinsiz masa ve sandalye konduğu yazıyor.",
        dayanak:
          "İşyerinizin önündeki kaldırıma izinsiz masa ve sandalye konulduğu görülmüştür.",
      },
      {
        metin: "Yazı size ulaştıktan sonra 7 iş günü içinde bunları kaldırmanız isteniyor.",
        dayanak:
          "Masa ve sandalyelerin, yazının tebliğ tarihinden itibaren 7 iş günü içinde kaldırılması gerekmektedir.",
      },
      {
        metin: "Kaldırılmazsa 3.100,00 TL para cezası verileceği belirtiliyor.",
        dayanak: "Kaldırılmaması hâlinde 3.100,00 TL idari para cezası uygulanacaktır.",
      },
      {
        metin: "Kaldırımı izinli kullanmak isteyenler 31.12.2026 tarihine kadar başvurabiliyor.",
        dayanak:
          "Kaldırım kullanım izni almak isteyenler 31.12.2026 tarihine kadar Emlak ve İstimlak Müdürlüğüne başvurabilir.",
      },
    ],
    istenenler: [
      {
        metin: "Masa ve sandalyeleri 7 iş günü içinde kaldırmak.",
        dayanak:
          "Masa ve sandalyelerin, yazının tebliğ tarihinden itibaren 7 iş günü içinde kaldırılması gerekmektedir.",
      },
      {
        metin: "İzin istenecekse işyeri ruhsatını ve vaziyet planını sunmak.",
        dayanak: "Başvuruda işyeri ruhsatının ve vaziyet planının sunulması zorunludur.",
      },
    ],
    sureler: [
      {
        konu: "Masa ve sandalyeleri kaldırma", sayi: 7, birim: "is_gunu", baslangic: "teblig", sabitTarih: null,
        dayanak:
          "Masa ve sandalyelerin, yazının tebliğ tarihinden itibaren 7 iş günü içinde kaldırılması gerekmektedir.",
      },
      {
        konu: "Kaldırım kullanım izni başvurusu", sayi: null, birim: null, baslangic: "diger", sabitTarih: "31.12.2026",
        dayanak:
          "Kaldırım kullanım izni almak isteyenler 31.12.2026 tarihine kadar Emlak ve İstimlak Müdürlüğüne başvurabilir.",
      },
    ],
    basvuruYerleri: [
      {
        konu: "İzin başvurusu", deger: "Emlak ve İstimlak Müdürlüğü",
        dayanak:
          "Kaldırım kullanım izni almak isteyenler 31.12.2026 tarihine kadar Emlak ve İstimlak Müdürlüğüne başvurabilir.",
      },
    ],
    tutarlar: [
      {
        konu: "Kaldırılmazsa uygulanacak ceza", deger: "3.100,00 TL",
        dayanak: "Kaldırılmaması hâlinde 3.100,00 TL idari para cezası uygulanacaktır.",
      },
    ],
    terimler: [
      {
        terim: "İstimlak", aciklama: "Kamulaştırma: bir taşınmazın kamu yararı için devletçe alınması.",
        dayanak:
          "Kaldırım kullanım izni almak isteyenler 31.12.2026 tarihine kadar Emlak ve İstimlak Müdürlüğüne başvurabilir.",
      },
      {
        terim: "Vaziyet planı", aciklama: "Yerin ve çevresinin yukarıdan görünüşünü gösteren çizim.",
        dayanak: "Başvuruda işyeri ruhsatının ve vaziyet planının sunulması zorunludur.",
      },
    ],
  },
  suresiz: {
    gonderenKurum: {
      deger: "Örnekkent Sosyal Yardımlaşma Birimi",
      dayanak: "ÖRNEKKENT SOSYAL YARDIMLAŞMA BİRİMİ",
    },
    belgeTuru: { deger: "Eksik evrak bildirimi", dayanak: "EKSİK EVRAK BİLDİRİMİ" },
    ozet: [
      {
        metin: "Yakacak yardımı başvurunuzda eksik belge olduğu yazıyor.",
        dayanak:
          "Yakacak yardımı başvurunuz incelenmiş ve başvuru dosyanızda eksik evrak bulunduğu anlaşılmıştır.",
      },
      {
        metin: "Gelir beyanınızı ve güncel ikametgâh belgenizi vermeniz isteniyor.",
        dayanak:
          "Hane halkı gelir beyanının ve güncel ikametgâh belgesinin Birimimize teslim edilmesi gerekmektedir.",
      },
      {
        metin: "Belgeler tamamlanana kadar başvurunuz değerlendirilmeyecek.",
        dayanak: "Eksik evrak tamamlanıncaya kadar başvurunuz değerlendirmeye alınamayacaktır.",
      },
    ],
    istenenler: [
      {
        metin: "Evde yaşayanların gelir beyanını teslim etmek.",
        dayanak:
          "Hane halkı gelir beyanının ve güncel ikametgâh belgesinin Birimimize teslim edilmesi gerekmektedir.",
      },
      {
        metin: "Güncel ikametgâh belgesini teslim etmek.",
        dayanak:
          "Hane halkı gelir beyanının ve güncel ikametgâh belgesinin Birimimize teslim edilmesi gerekmektedir.",
      },
    ],
    sureler: [],
    basvuruYerleri: [],
    tutarlar: [],
    terimler: [
      {
        terim: "Hane halkı", aciklama: "Aynı evde birlikte yaşayan kişiler.",
        dayanak:
          "Hane halkı gelir beyanının ve güncel ikametgâh belgesinin Birimimize teslim edilmesi gerekmektedir.",
      },
      {
        terim: "İkametgâh belgesi", aciklama: "Oturduğunuz adresi gösteren resmî belge.",
        dayanak:
          "Hane halkı gelir beyanının ve güncel ikametgâh belgesinin Birimimize teslim edilmesi gerekmektedir.",
      },
    ],
  },
};

const anahtar = (metin: string) => bosluklariSadelestir(maskele(metin).metin);

/** Kullanıcı isim gibi ifadeleri gizlemişse örnek yine tanınır; başka değişiklik kabul edilmez. */
function ayniBelge(ornek: string, gelen: string): boolean {
  const parcalar = gelen.split(GIZLI);
  const ilk = parcalar[0];
  const son = parcalar.at(-1)!;
  if (parcalar.length === 1) return ornek === gelen;
  if (!ornek.startsWith(ilk) || !ornek.endsWith(son)) return false;
  if (parcalar.join("").length < ornek.length * 0.8) return false;
  let konum = ilk.length;
  for (const p of parcalar.slice(1, -1)) {
    const i = ornek.indexOf(p, konum);
    if (i === -1) return false;
    konum = i + p.length;
  }
  return konum <= ornek.length - son.length;
}

/** Demo modu serbest metni çözümleyemez; yalnızca hazır örnekleri tanır. */
export function demoCiktisi(maskeliMetin: string): ModelCiktisi | null {
  const gelen = anahtar(maskeliMetin);
  const ornek = ORNEKLER.find((o) => ayniBelge(anahtar(o.metin), gelen));
  return ornek ? DEMO_CIKTILARI[ornek.id] : null;
}
