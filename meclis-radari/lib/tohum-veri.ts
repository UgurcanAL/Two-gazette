import type { Islenmis, Konu } from "./tipler";

/**
 * Kurgusal "Örnekşehir Belediyesi" kararları. Gerçek kişi, kurum veya yerle ilgisi yoktur.
 * Dayanaklar cümle sırasıyla yazılır (d: 0 = ilk cümle); böylece birebirlik baştan garanti olur,
 * testler yine de her kaydı dayanak denetiminden geçirir.
 */
type Taslak = {
  no: string;
  tarih: string;
  konu: Konu;
  baslik: string;
  metin: string[];
  ozet: [string, number][];
  mahalle?: [string, number][];
  butce?: [string, number];
  oy?: [string, number];
  etki?: [string, number][];
};

const TASLAKLAR: Taslak[] = [
  {
    no: "2026/12",
    tarih: "2026-01-12",
    konu: "imar",
    baslik: "Çınaraltı'nda bir arsa park alanına çevrildi",
    metin: [
      "İmar ve Şehircilik Komisyonunun raporu görüşüldü.",
      "Çınaraltı Mahallesi'nde bulunan 2.400 metrekarelik belediye arsasının 1/1000 ölçekli uygulama imar planında ticaret alanından park alanına dönüştürülmesine karar verilmiştir.",
      "Plan değişikliği belediye ilan panosunda ve internet sitesinde 30 gün süreyle askıya çıkarılacaktır.",
      "Askı süresi içinde plana yazılı olarak itiraz edilebilir.",
      "Rapor oy birliğiyle kabul edilmiştir.",
    ],
    ozet: [
      ["Çınaraltı Mahallesi'ndeki 2.400 metrekarelik belediye arsası ticaret alanı olmaktan çıkıp park alanı oldu.", 1],
      ["Plan değişikliği 30 gün boyunca herkesin görebileceği şekilde ilan edilecek.", 2],
      ["Bu süre içinde plana yazılı itiraz yapılabilir.", 3],
    ],
    mahalle: [["Çınaraltı", 1]],
    oy: ["oy birliğiyle kabul edilmiştir", 4],
    etki: [["Değişikliğe karşıysanız askı süresi içinde yazılı itirazda bulunabilirsiniz.", 3]],
  },
  {
    no: "2026/18",
    tarih: "2026-02-09",
    konu: "ulasim",
    baslik: "Yenidere'ye yeni otobüs hattı açılıyor",
    metin: [
      "Ulaşım Hizmetleri Müdürlüğünün teklifi görüşüldü.",
      "Yenidere Mahallesi ile şehir merkezi arasında 7Y numaralı yeni bir otobüs hattı açılmasına karar verilmiştir.",
      "Hat, 1 Mart 2026 tarihinden itibaren hafta içi 06.30 ile 22.00 saatleri arasında 20 dakikada bir sefer yapacaktır.",
      "Hafta sonu seferleri 40 dakikada bir düzenlenecektir.",
      "Teklif oy birliğiyle kabul edilmiştir.",
    ],
    ozet: [
      ["Yenidere Mahallesi ile şehir merkezi arasında 7Y numaralı otobüs hattı açılacak.", 1],
      ["Otobüsler 1 Mart 2026'dan itibaren hafta içi 20 dakikada bir kalkacak.", 2],
      ["Hafta sonu seferler 40 dakikada bir olacak.", 3],
    ],
    mahalle: [["Yenidere", 1]],
    oy: ["oy birliğiyle kabul edilmiştir", 4],
    etki: [["Hafta içi 06.30 ile 22.00 arasında Yenidere'den merkeze otobüsle gidebilirsiniz.", 2]],
  },
  {
    no: "2026/23",
    tarih: "2026-02-09",
    konu: "sosyal_destek",
    baslik: "Üniversite öğrencilerine eğitim desteği verilecek",
    metin: [
      "Sosyal Yardım İşleri Müdürlüğünün teklifi görüşüldü.",
      "Örnekşehir'de oturan ve ihtiyaç sahibi olduğu belirlenen 600 üniversite öğrencisine bir defaya mahsus 5.000 TL eğitim desteği verilmesine karar verilmiştir.",
      "Destek için toplam 3.000.000 TL ödenek ayrılmıştır.",
      "Başvurular 16 Şubat ile 6 Mart 2026 tarihleri arasında sosyal hizmet masalarına yapılacaktır.",
      "Teklif oy birliğiyle kabul edilmiştir.",
    ],
    ozet: [
      ["İhtiyaç sahibi 600 üniversite öğrencisine bir kez 5.000 TL eğitim desteği verilecek.", 1],
      ["Destek için toplam 3.000.000 TL ayrıldı.", 2],
      ["Başvurular 16 Şubat ile 6 Mart 2026 arasında sosyal hizmet masalarında alınacak.", 3],
    ],
    butce: ["3.000.000 TL", 2],
    oy: ["oy birliğiyle kabul edilmiştir", 4],
    etki: [["Örnekşehir'de oturan ihtiyaç sahibi bir üniversite öğrencisiyseniz bu desteğe başvurabilirsiniz.", 1]],
  },
  {
    no: "2026/31",
    tarih: "2026-03-09",
    konu: "cevre",
    baslik: "Gülpınar ve Akasya'ya atık getirme noktaları kuruluyor",
    metin: [
      "İklim Değişikliği ve Sıfır Atık Müdürlüğünün teklifi görüşüldü.",
      "Gülpınar Mahallesi'ne iki, Akasya Mahallesi'ne bir adet atık getirme noktası kurulmasına karar verilmiştir.",
      "Bu noktalarda kâğıt, cam, metal, plastik ve atık pil ayrı ayrı toplanacaktır.",
      "Kurulum için 480.000 TL harcanacaktır.",
      "Teklif oy birliğiyle kabul edilmiştir.",
    ],
    ozet: [
      ["Gülpınar Mahallesi'ne iki, Akasya Mahallesi'ne bir atık getirme noktası kurulacak.", 1],
      ["Kâğıt, cam, metal, plastik ve pil bu noktalarda ayrı toplanacak.", 2],
      ["Kurulum 480.000 TL'ye mal olacak.", 3],
    ],
    mahalle: [
      ["Gülpınar", 1],
      ["Akasya", 1],
    ],
    butce: ["480.000 TL", 3],
    oy: ["oy birliğiyle kabul edilmiştir", 4],
    etki: [["Geri dönüşebilen atıklarınızı ve pillerinizi bu noktalara bırakabilirsiniz.", 2]],
  },
  {
    no: "2026/37",
    tarih: "2026-04-06",
    konu: "butce",
    baslik: "Belediyenin 2025 yılı kesin hesabı kabul edildi",
    metin: [
      "Plan ve Bütçe Komisyonunun 2025 yılı kesin hesap raporu görüşüldü.",
      "2025 yılında belediyenin gelirinin 412.000.000 TL, giderinin 398.500.000 TL olarak gerçekleştiği görülmüştür.",
      "Gelir fazlası olan 13.500.000 TL'nin 2026 yılına devredilmesine karar verilmiştir.",
      "Kesin hesap, belediyenin internet sitesinde yayımlanacaktır.",
      "Rapor 19 kabul ve 8 ret oyuyla, oy çokluğuyla kabul edilmiştir.",
    ],
    ozet: [
      ["Belediye 2025'te 412.000.000 TL gelir elde etti, 398.500.000 TL harcadı.", 1],
      ["Artan 13.500.000 TL 2026 yılına aktarılacak.", 2],
      ["Kesin hesap belediyenin internet sitesinde yayımlanacak.", 3],
    ],
    butce: ["13.500.000 TL", 2],
    oy: ["19 kabul ve 8 ret oyuyla, oy çokluğuyla kabul edilmiştir", 4],
    etki: [["Belediyenin gelir ve giderlerini internet sitesinden inceleyebilirsiniz.", 3]],
  },
  {
    no: "2026/44",
    tarih: "2026-04-06",
    konu: "ulasim",
    baslik: "Değirmenbaşı'nda bir cadde tek yön oluyor",
    metin: [
      "Trafik Komisyonunun raporu görüşüldü.",
      "Değirmenbaşı Mahallesi'ndeki Pazar Caddesi'nin istasyon yönünden meydan yönüne doğru tek yönlü trafiğe açılmasına karar verilmiştir.",
      "Uygulama 4 Mayıs 2026 tarihinde başlayacaktır.",
      "Caddenin sağ tarafında 60 araçlık cep otoparkı düzenlenecektir.",
      "Rapor 21 kabul ve 6 ret oyuyla, oy çokluğuyla kabul edilmiştir.",
    ],
    ozet: [
      ["Değirmenbaşı Mahallesi'ndeki Pazar Caddesi istasyondan meydana doğru tek yön olacak.", 1],
      ["Uygulama 4 Mayıs 2026'da başlayacak.", 2],
      ["Caddenin sağ tarafına 60 araçlık cep otoparkı yapılacak.", 3],
    ],
    mahalle: [["Değirmenbaşı", 1]],
    oy: ["21 kabul ve 6 ret oyuyla, oy çokluğuyla kabul edilmiştir", 4],
    etki: [["Pazar Caddesi'ne meydan yönünden araçla giremezsiniz.", 1]],
  },
  {
    no: "2026/52",
    tarih: "2026-05-11",
    konu: "imar",
    baslik: "Yenidere'de yeni binalara kat sınırı getirildi",
    metin: [
      "İmar ve Şehircilik Komisyonunun raporu görüşüldü.",
      "Yenidere Mahallesi'nin dere yatağına 100 metreden yakın bölümünde yeni yapılacak binaların en fazla 3 katlı olmasına karar verilmiştir.",
      "Mevcut binalar bu karardan etkilenmeyecektir.",
      "Karar tarihinden önce alınmış yapı ruhsatları geçerliliğini koruyacaktır.",
      "Rapor 17 kabul ve 10 ret oyuyla, oy çokluğuyla kabul edilmiştir.",
    ],
    ozet: [
      ["Yenidere Mahallesi'nde dere yatağına 100 metreden yakın yeni binalar en fazla 3 katlı olabilecek.", 1],
      ["Var olan binalar için değişen bir şey yok.", 2],
      ["Karardan önce alınan yapı ruhsatları geçerli kalacak.", 3],
    ],
    mahalle: [["Yenidere", 1]],
    oy: ["17 kabul ve 10 ret oyuyla, oy çokluğuyla kabul edilmiştir", 4],
    etki: [
      ["Dere yatağına yakın bir arsanız varsa yeni binanız en fazla 3 katlı olabilir.", 1],
      ["Daha önce ruhsat aldıysanız ruhsatınız geçerlidir.", 3],
    ],
  },
  {
    no: "2026/58",
    tarih: "2026-05-11",
    konu: "sosyal_destek",
    baslik: "Gülpınar'da yaşlılar için gündüz merkezi açılacak",
    metin: [
      "Sosyal Yardım İşleri Müdürlüğünün teklifi görüşüldü.",
      "Gülpınar Mahallesi'ndeki belediye hizmet binasının zemin katında 65 yaş ve üzeri vatandaşlar için gündüz yaşam merkezi açılmasına karar verilmiştir.",
      "Merkez hafta içi 09.00 ile 17.00 saatleri arasında ücretsiz hizmet verecektir.",
      "Merkezin tefrişatı için 1.750.000 TL ödenek ayrılmıştır.",
      "Teklif oy birliğiyle kabul edilmiştir.",
    ],
    ozet: [
      ["Gülpınar Mahallesi'nde 65 yaş ve üzeri kişiler için gündüz yaşam merkezi açılacak.", 1],
      ["Merkez hafta içi 09.00 ile 17.00 arasında ücretsiz olacak.", 2],
      ["Merkezin eşyaları için 1.750.000 TL ayrıldı.", 3],
    ],
    mahalle: [["Gülpınar", 1]],
    butce: ["1.750.000 TL", 3],
    oy: ["oy birliğiyle kabul edilmiştir", 4],
    etki: [["Merkezden yararlanmak için ücret ödemezsiniz.", 2]],
  },
  {
    no: "2026/66",
    tarih: "2026-06-08",
    konu: "cevre",
    baslik: "Park sulamasında yağmur suyu kullanılacak",
    metin: [
      "Park ve Bahçeler Müdürlüğünün teklifi görüşüldü.",
      "Çınaraltı, Akasya ve Değirmenbaşı mahallelerindeki parklara yağmur suyu depoları yapılmasına karar verilmiştir.",
      "Depolarda biriken su, parkların sulanmasında kullanılacaktır.",
      "Depoların yapımı için 2.200.000 TL ödenek ayrılmıştır.",
      "Teklif oy birliğiyle kabul edilmiştir.",
    ],
    ozet: [
      ["Çınaraltı, Akasya ve Değirmenbaşı mahallelerindeki parklara yağmur suyu depoları yapılacak.", 1],
      ["Biriken su parkları sulamak için kullanılacak.", 2],
      ["Depolar için 2.200.000 TL ayrıldı.", 3],
    ],
    mahalle: [
      ["Çınaraltı", 1],
      ["Akasya", 1],
      ["Değirmenbaşı", 1],
    ],
    butce: ["2.200.000 TL", 3],
    oy: ["oy birliğiyle kabul edilmiştir", 4],
  },
  {
    no: "2026/73",
    tarih: "2026-07-06",
    konu: "ulasim",
    baslik: "Akasya ile Çınaraltı arasına bisiklet yolu yapılacak",
    metin: [
      "Ulaşım Hizmetleri Müdürlüğünün teklifi görüşüldü.",
      "Akasya Mahallesi ile Çınaraltı Mahallesi arasında 3,2 kilometre uzunluğunda ayrılmış bisiklet yolu yapılmasına karar verilmiştir.",
      "Yapım işi için 6.400.000 TL ödenek ayrılmıştır.",
      "Çalışmalar süresince güzergâhtaki yol kenarı park yerleri kullanıma kapatılacaktır.",
      "Teklif 20 kabul ve 7 ret oyuyla, oy çokluğuyla kabul edilmiştir.",
    ],
    ozet: [
      ["Akasya Mahallesi ile Çınaraltı Mahallesi arasına 3,2 kilometrelik bisiklet yolu yapılacak.", 1],
      ["Yapım için 6.400.000 TL ayrıldı.", 2],
      ["Çalışma sürerken yol kenarındaki park yerleri kapalı olacak.", 3],
    ],
    mahalle: [
      ["Akasya", 1],
      ["Çınaraltı", 1],
    ],
    butce: ["6.400.000 TL", 2],
    oy: ["20 kabul ve 7 ret oyuyla, oy çokluğuyla kabul edilmiştir", 4],
    etki: [["Çalışmalar bitene kadar bu güzergâhta yol kenarına araç park edemezsiniz.", 3]],
  },
  {
    no: "2026/81",
    tarih: "2026-09-07",
    konu: "sosyal_destek",
    baslik: "Emekliler için mahalle lokantasında indirimli yemek",
    metin: [
      "Kültür ve Sosyal İşler Müdürlüğünün teklifi görüşüldü.",
      "Değirmenbaşı Mahallesi'nde açılacak mahalle lokantasında emeklilere öğle yemeğinin 60 TL'ye sunulmasına karar verilmiştir.",
      "İndirimden yararlanmak için emekli kimlik kartının gösterilmesi yeterlidir.",
      "Lokanta 5 Ekim 2026 tarihinde hizmete başlayacaktır.",
    ],
    ozet: [
      ["Değirmenbaşı Mahallesi'ndeki mahalle lokantasında emekliler öğle yemeğini 60 TL'ye yiyebilecek.", 1],
      ["Emekli kimlik kartını göstermek yeterli olacak.", 2],
      ["Lokanta 5 Ekim 2026'da açılacak.", 3],
    ],
    mahalle: [["Değirmenbaşı", 1]],
    etki: [["Emekliyseniz kartınızı göstererek indirimli yemek alabilirsiniz.", 2]],
  },
  {
    no: "2026/94",
    tarih: "2026-10-05",
    konu: "cevre",
    baslik: "Yenidere'de dere kenarı temizlenip ağaçlandırılacak",
    metin: [
      "Çevre ve Sağlık Komisyonunun raporu görüşüldü.",
      "Yenidere Mahallesi'nden geçen derenin 1,8 kilometrelik bölümünde temizlik yapılmasına ve dere kenarına 450 ağaç dikilmesine karar verilmiştir.",
      "Çalışmalar 2 Kasım 2026 tarihinde başlayacak ve en geç 90 gün içinde tamamlanacaktır.",
      "Çalışma süresince dere kenarındaki yürüyüş yolu kapalı kalacaktır.",
      "Rapor oy birliğiyle kabul edilmiştir.",
    ],
    ozet: [
      ["Yenidere Mahallesi'nden geçen derenin 1,8 kilometresi temizlenecek ve kenarına 450 ağaç dikilecek.", 1],
      ["İş 2 Kasım 2026'da başlayıp en geç 90 günde bitecek.", 2],
      ["Bu sürede dere kenarındaki yürüyüş yolu kapalı olacak.", 3],
    ],
    mahalle: [["Yenidere", 1]],
    oy: ["oy birliğiyle kabul edilmiştir", 4],
    etki: [["Çalışma bitene kadar dere kenarındaki yürüyüş yolunu kullanamazsınız.", 3]],
  },
  {
    no: "2026/103",
    tarih: "2026-11-02",
    konu: "imar",
    baslik: "Akasya'da okul alanı büyütüldü",
    metin: [
      "İmar ve Şehircilik Komisyonunun raporu görüşüldü.",
      "Akasya Mahallesi'ndeki ilkokula bitişik 1.100 metrekarelik yeşil alanın imar planında eğitim alanına dahil edilmesine karar verilmiştir.",
      "Kaldırılan yeşil alana karşılık aynı mahallede 1.350 metrekarelik yeni bir yeşil alan ayrılmıştır.",
      "Plan değişikliği 30 gün süreyle askıda kalacaktır.",
      "Rapor 16 kabul ve 11 ret oyuyla, oy çokluğuyla kabul edilmiştir.",
    ],
    ozet: [
      ["Akasya Mahallesi'ndeki ilkokulun yanında bulunan 1.100 metrekarelik yeşil alan okul alanına katıldı.", 1],
      ["Bunun yerine aynı mahallede 1.350 metrekarelik yeni bir yeşil alan ayrıldı.", 2],
      ["Plan değişikliği 30 gün askıda kalacak.", 3],
    ],
    mahalle: [["Akasya", 1]],
    oy: ["16 kabul ve 11 ret oyuyla, oy çokluğuyla kabul edilmiştir", 4],
  },
  {
    no: "2026/112",
    tarih: "2026-11-23",
    konu: "butce",
    baslik: "Belediyenin 2027 bütçesi kabul edildi",
    metin: [
      "Plan ve Bütçe Komisyonunun 2027 yılı bütçe tasarısına ilişkin raporu görüşüldü.",
      "2027 yılı gider bütçesinin 520.000.000 TL olarak belirlenmesine karar verilmiştir.",
      "Bütçenin 145.000.000 TL'lik bölümü yol, kaldırım ve park yapımına ayrılmıştır.",
      "Sosyal yardımlar için ayrılan pay 62.000.000 TL'dir.",
      "Bütçe 18 kabul ve 9 ret oyuyla, oy çokluğuyla kabul edilmiştir.",
    ],
    ozet: [
      ["Belediye 2027'de 520.000.000 TL harcamayı planlıyor.", 1],
      ["Bunun 145.000.000 TL'si yol, kaldırım ve park yapımına gidecek.", 2],
      ["Sosyal yardımlara 62.000.000 TL ayrıldı.", 3],
    ],
    butce: ["520.000.000 TL", 1],
    oy: ["18 kabul ve 9 ret oyuyla, oy çokluğuyla kabul edilmiştir", 4],
  },
  {
    no: "2026/120",
    tarih: "2026-12-07",
    konu: "diger",
    baslik: "Gülpınar semt pazarının günü ve saati değişti",
    metin: [
      "Zabıta Müdürlüğünün teklifi görüşüldü.",
      "Gülpınar Mahallesi'nde salı günleri kurulan semt pazarının perşembe günleri kurulmasına karar verilmiştir.",
      "Pazar 08.00 ile 19.00 saatleri arasında açık olacaktır.",
      "Değişiklik 7 Ocak 2027 tarihinden itibaren uygulanacaktır.",
      "Teklif oy birliğiyle kabul edilmiştir.",
    ],
    ozet: [
      ["Gülpınar Mahallesi'ndeki semt pazarı artık salı yerine perşembe günleri kurulacak.", 1],
      ["Pazar 08.00 ile 19.00 arasında açık olacak.", 2],
      ["Yeni düzen 7 Ocak 2027'de başlayacak.", 3],
    ],
    mahalle: [["Gülpınar", 1]],
    oy: ["oy birliğiyle kabul edilmiştir", 4],
    etki: [["Pazar alışverişi için salı değil perşembe günü gitmeniz gerekir.", 1]],
  },
];

export type TohumKarar = { kararNo: string; tarih: string; metin: string; islenmis: Islenmis };

export const TOHUM: TohumKarar[] = TASLAKLAR.map((t) => {
  const [giris, ...kalan] = t.metin;
  const sonuc = t.oy ? kalan.pop() : undefined;
  const [y, a, g] = t.tarih.split("-");
  const d = (i: number) => t.metin[i];
  return {
    kararNo: t.no,
    tarih: t.tarih,
    metin: [
      "ÖRNEKŞEHİR BELEDİYE MECLİSİ KARARI (KURGUSAL)",
      `Karar No: ${t.no}. Karar Tarihi: ${g}.${a}.${y}.`,
      giris,
      kalan.join(" "),
      ...(sonuc ? [sonuc] : []),
    ].join("\n\n"),
    islenmis: {
      baslik: t.baslik,
      konu: t.konu,
      ozet: t.ozet.map(([cumle, i]) => ({ cumle, dayanak: d(i) })),
      mahalleler: (t.mahalle ?? []).map(([ad, i]) => ({ ad, dayanak: d(i) })),
      butce: t.butce ? { tutar: t.butce[0], dayanak: d(t.butce[1]) } : null,
      oylama: t.oy ? { sonuc: t.oy[0], dayanak: d(t.oy[1]) } : null,
      etki: (t.etki ?? []).map(([aciklama, i]) => ({ aciklama, dayanak: d(i) })),
    },
  };
});
