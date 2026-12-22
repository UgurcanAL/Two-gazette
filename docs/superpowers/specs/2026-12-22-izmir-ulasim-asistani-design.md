# İzmir Toplu Taşıma Asistanı (P04): kısa tasarım

**Amaç:** "X'ten Y'ye nasıl giderim?" sorusuna resmî veriden hesaplanan rota ve sade Türkçe cevap; duraklar ve canlı otobüsler haritada. KMY 3069 final projesi.

**Hedefler:** girişsiz açılan tek sayfa, en fazla üç seçenek, otobüs + metro + tramvay + İZBAN, YZ çalışmasa da ayakta kalan demo.
**Kapsam dışı:** vapur, ücret hesabı, üyelik, kişisel veri saklama.

**Yaklaşımlar:** (1) Gemini + sunucuda gizli anahtar, (2) Claude + aynı yapı, (3) yalnızca kural. Seçilen: 1; 3 yedek.

**Bölüşüm:** YZ soruyu yapılandırır ve cevabı yazar. Rotayı tarayıcıda çalışan RAPTOR algoritması hesaplar. YZ metnindeki her sayı rota verisinde geçmiyorsa metin atılır, şablon cevap gösterilir.

**Veri:** otobüs durak sırası GTFS (Ağustos 2026), otobüs saatleri ESHOT açık veri servisi (Aralık 2026), metro/tramvay GTFS (Temmuz 2026), İZBAN saatleri İzmir OpenAPI.

**Onaydan sonra değişen:** ESHOT verisinde tüm seferler "engelliye uygun" işaretli olduğundan sefer filtresi anlamsız. "Erişilebilir" modu yürümeyi ve aktarmayı azaltır; durak erişilebilirliği verisi olmadığı ekranda yazar.
