# İzmir Toplu Taşıma Asistanı (P04)

"Bornova'dan Konak'a nasıl giderim?" sorusuna otobüs, metro, tramvay ve İZBAN tarifelerinden hesaplanan rotayla cevap veren web uygulaması.

- **YZ (Gemini):** soruyu yapılandırır, hazır rotayı sade Türkçeyle anlatır. Rota önermez. Cevabındaki bir sayı rota verisinde yoksa metin kullanılmaz, şablon cevap gösterilir.
- **Rota:** tarayıcıda çalışan RAPTOR algoritması (`js/rota.js`).
- **YZ kapalıysa:** `js/yer.js` içindeki kurallar soruyu çözer; uygulama çalışmaya devam eder.

## Çalıştırma

```bash
npm start                          # http://localhost:3000 (YZ'siz)
GEMINI_API_KEY=... npm start       # YZ ile
npm test
```

## Vercel'de yayınlama

1. Vercel'de bu depoyu içe aktarın, **Root Directory** olarak `izmir-ulasim` seçin.
2. Environment Variables bölümüne `GEMINI_API_KEY` ekleyin (isteğe bağlı: `GEMINI_MODEL`).
3. Yayınlayın ve bağlantıyı gizli sekmede, giriş yapmadan deneyin.

## Veri

| Veri | Kaynak | Tarih |
|---|---|---|
| Otobüs durak sırası, güzergâh | ESHOT GTFS (Mobility Database kopyası) | Ağustos 2026 |
| Otobüs saatleri, hatlar, mahalleler, duyurular | ESHOT açık veri servisi | 22.12.2026'da indirildi |
| Metro, tramvay | Resmî GTFS | Temmuz 2026 |
| İZBAN istasyon ve saatleri | openapi.izmir.bel.tr | 22.12.2026'da indirildi |
| Canlı otobüs konumu | openapi.izmir.bel.tr | anlık |

Yeniden üretmek için: `python3 veri/hazirla.py HAM_KLASOR data`.

## Bilinen sınırlar

- Saat listesindeki 45 hat yönünün (ör. 21, 27, 259, 303) durak sırası veride olmadığı için bu yönler rotalara girmez.
- 24 ring hattının dönüş saati yayımlanmıyor; kalkış + yol süresiyle tahmin edilir ve "yaklaşık" yazılır.
- Vapur yok. İZBAN için gün ayrımı veride yok, her gün aynı saatler kullanılır. Resmî tatiller hesaba katılmaz.
- ESHOT verisinde tüm seferler engelliye uygun işaretli, durak erişilebilirliği ise yok. "Az yürüme, az aktarma" bu yüzden yalnızca yürümeyi ve aktarmayı azaltır.
