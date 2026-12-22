# Meclis Radarı

Belediye meclis kararlarını sade Türkçeye çeviren, konu ve mahalleye göre aranabilir yapan mobil uyumlu bir web uygulaması prototipi.

> **Üniversite dersi projesidir, resmî belediye uygulaması değildir.** Örnekşehir Belediyesi, 5 mahallesi ve 15 kararı tümüyle kurgusaldır. Bu uyarı uygulamanın her sayfasında görünür.

## Kurulum

Node.js 22 veya üstü gerekir.

```bash
cd meclis-radari
npm install
cp .env.example .env      # ADMIN_PASSWORD değerini doldurun
npm run dev               # http://localhost:3000
```

İlk açılışta `data/meclis.db` oluşur ve 15 kurgusal karar yüklenir.

| Komut | Ne yapar? |
|---|---|
| `npm test` | Testleri çalıştırır |
| `npm run typecheck` | Tür denetimi yapar |
| `npm run build && npm start` | Üretim derlemesini çalıştırır |
| `npm run sifirla` | Veri tabanını siler, örnek veriye döner (önce uygulamayı durdurun) |

### Ortam değişkenleri

| Değişken | Açıklama |
|---|---|
| `ADMIN_PASSWORD` | Yönetim parolası. Boşsa yönetim ekranı kapalıdır. |
| `ANTHROPIC_API_KEY` | API anahtarı. Yalnızca sunucuda okunur. |
| `ANTHROPIC_MODEL` | Model adı, örneğin `claude-opus-5-6`. |
| `DATABASE_PATH` | İsteğe bağlı SQLite dosya yolu. |

### Demo modu

`ANTHROPIC_API_KEY` veya `ANTHROPIC_MODEL` boşsa uygulama demo modunda çalışır:

- 15 karar önceden hazırlanmış özetlerle gelir.
- "Kararlara sor", yapay zekâ yerine onaylı özetlerde anahtar kelime araması yapar.
- Yeni kararın özeti elle doldurulur.

### Onay akışını deneme (API anahtarı gerekmez)

1. Alt bilgideki **Yönetim** bağlantısından girin, **Karar ekle**'yi seçin.
2. Karar no `2026/131`, tarih `14.12.2026` yazın. Metin için `ornekler/ornek-karar.pdf` dosyasını seçin ya da `.txt` sürümünü yapıştırın.
3. Önerilen ad, adres ve telefonu kontrol edip maskelemeyi onaylayın.
4. **Hazır örneği yükle**'yi seçin. Bu çıktıda bilerek bırakılmış bir hata vardır: Özet 3'ün dayanağı metinde birebir geçmez ve yayın düğmesi kapalı kalır.
5. Dayanağı listeden seçerek düzeltin, onaylayıp yayımlayın. Düzeltme denetim kaydında görünür.

## Mimari

Next.js (App Router), TypeScript, Tailwind CSS, SQLite (`better-sqlite3`), Anthropic TypeScript SDK.

```
Yönetici: metin / PDF
   │  lib/pdf.ts, lib/metin.ts      metni çıkar, boşlukları tek biçime getir
   ▼
Maskeleme (öneri + yönetici onayı)  lib/maskele.ts     → ham metin silinir
   ▼
Yapay zekâ taslağı                  lib/ai.ts          → yalnızca maskeli metin gider
   ▼
Dayanak denetimi (kod)              lib/denetim.ts     → hata varsa yayın engellenir
   ▼
Düzeltme + yönetici onayı           lib/depo.ts        → denetim kaydına yazılır
   ▼
Yayın: liste, karar sayfası, pano, Kararlara sor
```

| Yol | İçerik |
|---|---|
| `app/` | Sayfalar ve sunucu eylemleri |
| `components/ortak.tsx` | Karar kartı, işaretli orijinal metin |
| `lib/depo.ts` | Durum geçişleri. Halka açık sayfalar yalnızca `yayinda` durumundaki kararları okur. |
| `lib/sor.ts` | Soru-cevap, yanıtın doğrulanması, demo araması |
| `lib/tohum-veri.ts` | 15 kurgusal karar |
| `test/` | Filtreleme, dayanak denetimi, maskeleme, onay akışı, cevapsız soru, oturum testleri |

### Dayanak denetimi neyi kontrol eder?

**Yayını engelleyen hatalar**

- Dayanak metinde harfi harfine geçmiyor ya da 4 kelimeden kısa.
- Başlık, özet veya etki cümlesinde metinde olmayan bir sayı ya da mahalle var.
- Mahalle, tutar veya oylama sonucu kendi dayanağında aynı yazımla geçmiyor.
- Özet 3 cümle değil.

**Yöneticiye gösterilen uyarılar**

- Dayanak yarım cümle.
- Metinde geçen bir mahalle, tutar veya oylama sonucu atlanmış.
- Cümlede yorum ya da siyasi ifade olabilir.
- Metinde yapay zekâya yönelik talimat gibi bir ifade var.

Boş kalan mahalle, bütçe ve oylama alanları "Belirtilmemiş" olarak görünür.

### Kararlara sor

Model yalnızca yayımlanmış kararları görür ve her cümle için karar numarası ile birebir alıntı vermek zorundadır. Kod her cümleyi kaynağıyla karşılaştırır, doğrulanamayanı atar. Geriye cümle kalmazsa yanıt "Bu kararlarda bilgi bulamadım" olur. Karar sayısı 40'ı aşarsa önce anahtar kelimeyle en ilgili 40 karar seçilir.

### Anthropic API kullanımı

Model adı ve SDK kullanımı 22 Aralık 2026'da resmî dokümandan doğrulandı: [modeller](https://platform.claude.com/docs/en/about-claude/models/overview), [yapılandırılmış çıktı](https://platform.claude.com/docs/en/build-with-claude/structured-outputs). `client.messages.parse()` ve `zodOutputFormat()` kullanılır. Yanıt yalnızca `stop_reason` değeri `end_turn` ise işlenir.

## Şeffaflık ve hesap verebilirliğe katkısı

- **Anlaşılırlık:** Karar dili, uzman olmayan birinin okuyabileceği üç cümleye iner.
- **Doğrulanabilirlik:** Her iddianın yanında dayanağı, onun yanında da orijinal metin durur. Okur özete güvenmek zorunda kalmaz.
- **Erişilebilirlik:** Kararlar konu, mahalle ve kelimeyle bulunur. Pano, meclisin hangi konu ve mahallelerde karar aldığını gösterir.
- **İzlenebilirlik:** Taslağı kimin veya hangi modelin yazdığı, hangi alanların düzeltildiği ve onay zamanı kaydedilir. Kayıt, veri tabanı tetikleyicileriyle değiştirme ve silmeye kapalıdır. Karar sayfasında özet bir geçmiş görünür.
- **Bilgi sınırının açıklığı:** Metinde olmayan bilgi "Belirtilmemiş", yanıtlanamayan soru "bilgi bulamadım" diye gösterilir.

## Riskler ve alınan önlemler

| Risk | Önlem | Kalan risk |
|---|---|---|
| Yapay zekâ bilgi uydurur | Birebir dayanak, sayı ve mahalle denetimi, yönetici onayı | Dayanak doğru olsa da yorum yanlış olabilir |
| Kişisel veri sızar | Öneri, yönetici kontrolü, maskeleme; ham metin silinir, kayda yazılmaz | Otomatik öneri her adı bulamaz; son sorumluluk yöneticidedir |
| Metne gömülü talimat modeli yönlendirir | Metin veri olarak etiketlenir, modelin aracı yoktur, çıktı şemaya ve denetime tabidir, şüpheli ifade uyarı verir | Tarafsız görünen ama yanlı bir özet yöneticinin dikkatine kalır |
| Siyasi yanlılık | Talimat, uyarı listesi, yönetici onayı | Hangi kararın yayımlandığı da bir seçimdir |
| Yetkisiz erişim | Parola, imzalı ve süreli çerez, deneme sınırı, her eylemde oturum denetimi | Tek ortak parola vardır |
| Özet, kararın yerine geçer | Her sayfada orijinal metnin esas olduğu notu | Okur yine de yalnızca özete bakabilir |

**Veri saklama:** API'ye gönderilen metin Anthropic'in saklama koşullarına tabidir. `claude-opus-5-6` sıfır veri saklama seçeneğiyle kullanılamayabilir; gerçek veriyle çalışmadan önce [saklama koşullarına](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention) ve KVKK yükümlülüklerine bakın.

## Sınırlılıklar

- Denetim, dayanağın **var olduğunu** kanıtlar, özetin onu **doğru anlattığını** kanıtlamaz. Yazıyla yazılmış sayılar ("üç yüz") denetlenmez.
- "Orijinal metin" maskelenmiş sürümdür. Satır sonları ve art arda boşluklar da tek biçime getirilir.
- Taranmış (görüntü) PDF okunmaz. Çok sütunlu PDF'lerde metin sırası bozulabilir.
- Mahalle adları yalnızca "X Mahallesi" kalıbıyla tanınır; atlanan mahalle uyarısı her yazımı yakalamaz.
- Demo modundaki arama eş anlamlıları bilmez ("belediye otobüsü" yerine "toplu taşıma" gibi) ve bilmediği bir sözcükte yanıt vermemeyi seçer.
- Tek yönetici hesabı vardır; kayıtlar kişiyi ayırt etmez. Denetim kaydı uygulama içinden değiştirilemez ama veri tabanı dosyasına erişen biri dosyayı değiştirebilir.
- Düzeltmelerin eski hâli kayıtta kalır. Maskeleme adımında gözden kaçıp özete giren bir kişisel veri, sonradan maskelense de bu eski kayıtlarda kalabilir.
- Hız sınırı bellekte tutulur. İnternete açmadan önce ters vekil, HTTPS ve kalıcı hız sınırı gerekir.
- Gerçek kararlarla ve gerçek kullanıcılarla sınanmamıştır.
