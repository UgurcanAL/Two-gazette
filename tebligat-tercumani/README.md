# Tebligat Tercümanı

Resmî yazıları sade Türkçeyle açıklayan, mobil uyumlu bir web uygulaması prototipi.

> **Resmî hizmet değildir.** Üniversite dersi projesidir. Hiçbir kamu kurumuyla bağlantısı yoktur ve hukuki tavsiye vermez.

Kullanıcı yazıyı yapıştırır veya metin içeren bir PDF seçer. Uygulama gönderen kurumu, belge türünü, en fazla 5 cümlelik özeti, istenenleri, süreleri, başvuru yerini, tutarı ve zor terimleri gösterir. Her bilginin altında belgedeki dayanak cümle bulunur.

## Kurulum

Node.js 22.18 veya üstü gerekir.

```bash
cd tebligat-tercumani
npm install
npm run dev        # http://localhost:3000
```

Bu hâliyle **Demo** modunda açılır: yapay zekâ çağrılmaz, yalnızca 5 kurgusal örnek açıklanır. Kendi metninizi açıklatmak için:

```bash
cp .env.example .env   # ANTHROPIC_API_KEY değerini doldurun, sunucuyu yeniden başlatın
```

| Değişken | Anlamı |
|---|---|
| `ANTHROPIC_API_KEY` | Boşsa Demo modu. Yalnızca sunucuda okunur. |
| `ANTHROPIC_MODEL` | Model adı. Güncel adlar: [Models overview](https://platform.claude.com/docs/en/models/overview). |

| Komut | İşi |
|---|---|
| `npm test` | Maskeleme, tarih ve dayanak testleri |
| `npm run typecheck` | Tür denetimi |
| `npm run build && npm start` | Üretim derlemesi |

Örnek belgeler `src/lib/ornekler.ts` içindedir. PDF yüklemeyi denemek için aynı belgeler `public/ornekler/` klasöründe hazırdır.

## Artifact sürümü (bilgisayar ve sunucu gerekmez)

`npm run build:artifact`, uygulamayı tek dosyaya (`artifact/dist/index.html`) paketler. Bu dosya claude.ai'de artifact olarak yayımlanır ve `sample` yetkisi ister. Farkları:

- Sunucu ve API anahtarı yoktur. Kendi metniniz, sayfayı açan kişinin Claude hesabıyla açıklanır ve onun kullanım hakkından düşer.
- Hazır örnekler demo sonuçlarını kullanır, Claude'a gönderilmez.
- Maskeleme, dayanak denetimi ve tarih hesabı aynı koddur, ancak hepsi tarayıcıda çalışır.
- Çıktı biçimini API zorlamaz; istemde şema verilir, yanıt Zod ile doğrulanır, uymayan yanıt reddedilir.
- Saklama koşulları API'nin değil, kişinin Claude hesabının koşullarıdır.

## Mimari

```
TARAYICI                                            SUNUCU (/api/acikla)
yapıştır / PDF'yi cihazda oku
  → maskele → kullanıcı görür, düzeltir, onaylar ──→ yeniden maskele
                                                      → Claude (şemalı JSON) veya demo sonucu
                                                      → dayanak denetimi
son tarihi hesapla ← tebliğ tarihi (cihazda kalır) ←─ doğrulanmış sonuç
```

| Dosya | Görevi |
|---|---|
| `src/lib/maskele.ts` | TC kimlik no, telefon, IBAN, e-posta maskeleme; seçilen ifadeyi gizleme |
| `src/lib/denetle.ts` | Dayanağı tutmayan bilgiyi atma |
| `src/lib/sayi.ts` | "otuz (30) gün", "yedi iş günü" gibi Türkçe süreleri okuma |
| `src/lib/tarih.ts` | Son tarih hesabı |
| `src/lib/sema.ts` | Model çıktısı, istek ve sonuç şemaları (Zod) |
| `src/lib/claude.ts` | Anthropic çağrısı (yalnızca sunucu) |
| `src/lib/demo.ts` | Elle yazılmış demo sonuçları; canlı çıktıyla aynı denetimden geçer |
| `src/lib/istem.ts` | Sistem istemi |
| `artifact/` | Artifact sürümünün girişi ve paketlemesi |
| `src/components/` | Arayüz, PDF okuma, sesli okuma |

### Dayanak denetimi

Model çıktısı güvenilmez girdi sayılır. Bir bilgi ancak şu koşullarda gösterilir:

1. Dayanak belgede birebir geçer. Tek hoşgörü satır sonu ve boşluk farkıdır. Alıntı sayı veya sözcük ortasından başlayamaz: "7 gün içinde", "17 gün içinde" cümlesinin dayanağı sayılmaz.
2. Bilgideki her rakam ve süre dayanakta da geçer.
3. Kurum, başvuru yeri, tutar ve terim dayanakta yazıldığı gibi geçer.
4. Belgede hiç geçmeyen bir merci veya mevzuat türü (mahkeme, kanun, madde gibi) bilgide de geçmez.
5. Bilinen tavsiye ve sonuç tahmini kalıplarını içermez.

Ekranda iki durum ayrı gösterilir: **"Belgede belirtilmemiş"** (model bulmadı) ve **"doğrulanamadı"** (model bir şey yazdı, denetim attı). Süre çıkarılamadığı hâlde belgede süreye benzeyen bir ifade varsa ayrıca uyarı çıkar.

### Tarih hesabı

Model tarih hesaplamaz. Kod, belgede doğrulanmış süreyi kullanıcının girdiği tebliğ tarihine ekler:

- Tebliğ günü sayılmaz.
- Ay ve yıl hesabında hedef ayda o gün yoksa ayın son günü alınır.
- İş günü hesabında yalnızca cumartesi ve pazar atlanır.
- Hafta sonuna denk gelen tarih kaydırılmaz, işaretlenir.
- Dayanak cümle süreyi tebliğe bağlamıyorsa tarih hesaplanmaz.

### Belge içindeki talimatlar

Belge her istekte değişen bir etiketle sarılır ve modele veri olduğu söylenir. Modelin hiçbir aracı yoktur; çıktısı şemaya ve denetime tabidir. Bu önlemler riski azaltır, sıfırlamaz.

## KVKK ve etik riskler

Bu bölüm hukuki görüş değildir. Gerçek kişilerin belgeleriyle kullanmadan önce üniversitenin KVKK birimine ve etik kuruluna danışın.

| Risk | Alınan önlem | Kalan risk |
|---|---|---|
| Belgede kişisel, hatta özel nitelikli veri bulunması (sağlık, ceza mahkûmiyeti) | Dört veri türü maskelenir; maskeli metin gösterilir ve onay alınır | İsim, adres, plaka, dosya no ve sağlık bilgisi otomatik yakalanmaz |
| Yurt dışına aktarım | Onay metni Anthropic'i ve yurt dışını açıkça söyler | Bu onay kutusu tek başına KVKK m. 9'daki aktarım koşullarını karşılamayabilir. Aydınlatma metni hazırlanmamıştır |
| Saklama | Uygulamada veritabanı, çerez ve belge günlüğü yoktur; yanıtlar `no-store` ile döner; SDK günlüğü kapalıdır | Anthropic'in saklaması modele bağlıdır (aşağıda). Barındırma hizmetinin kendi günlükleri ayrıca incelenmelidir |
| Yanlış açıklama yüzünden süre kaçırma | Dayanak denetimi, kodla hesap, "tahmini" ibaresi, uyarılar | Dayanağı doğru ama yorumu yanlış bir cümle denetimden geçebilir |
| Aşırı güven, resmî sanılma | Her sayfada uyarı; logo ve e-Devlet benzeri tasarım yok | Kullanıcı yine de tek kaynak olarak kullanabilir |
| Eşitsiz erişim | Büyük yazı, yüksek kontrast, klavye, sesli okuma | Gerçek kullanıcılarla erişilebilirlik testi yapılmadı |

**Model seçimi saklamayı etkiler.** Aralık 2026'da [resmî sayfaya](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention) göre API'de konuşma içeriği varsayılan olarak saklanmaz; ancak Claude Opus 5.6 ile Fable ve Mythos modelleri 30 gün saklama gerektirir. Bu yüzden varsayılan `claude-sonnet-5-6` seçildi. Yasal zorunluluk veya güvenlik incelemesi hâlinde her modelde saklama olabilir. Modeli değiştirmeden önce sayfayı yeniden okuyun.

**Sesli okuma** tarayıcının özelliğidir. Cihazdaki Türkçe ses tercih edilir. Yalnızca çevrimiçi ses varsa açıklama metni tarayıcı üreticisine gidebilir; ekranda not çıkar.

## Sınırlılıklar

- Taranmış (görüntü) PDF okunmaz; OCR yoktur. Sınır 20 sayfa, 10 MB ve 30.000 karakterdir.
- Resmî ve adli tatiller, elektronik tebligatın tebliğ anı, muhtara bırakma ve ilanen tebliğ hesaba katılmaz.
- Maskeleme Türk biçimlerine göredir; yabancı IBAN ve telefonlar kaçabilir. 11 haneli başka numaralar (örneğin dosya no) da TC kimlik no sanılıp gizlenebilir.
- Denetim katıdır: modelin bir harfi farklı kopyaladığı doğru bilgi de atılır.
- Denetim anlamı ölçmez. Terim açıklamaları genel bilgidir; dayanak yalnızca terimin geçtiği yeri gösterir. Yazıyla yazılmış sayılar yalnızca süre ifadelerinde karşılaştırılır.
- Tavsiye süzgeci belirli kalıpları tanır, bütün ifadeleri yakalamaz.
- Demo modu serbest metni açıklamaz; bilmediği belge için sonuç uydurmaz.
- İstek sınırlama (rate limit) ve kötüye kullanım koruması yoktur. Anahtarla herkese açık yayımlamadan önce eklenmelidir.
- Örnek belgelerdeki kurum, kişi, süre ve tutarlar uydurmadır; mevzuat kaynağı olarak kullanılamaz.
- Model kalitesi gerçek belgelerle ölçülmedi. Ders sunumundan önce anonimleştirilmiş bir örneklemle değerlendirme yapılması önerilir.
