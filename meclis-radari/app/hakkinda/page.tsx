export const metadata = { title: "Nasıl çalışır?" };

const ADIMLAR = [
  ["Yönetici kararı ekler", "Metin veya metin içeren PDF. Uygulama hiçbir siteyi kendiliğinden taramaz."],
  ["Kişisel veriler gizlenir", "Uygulama olası ad, adres ve numaraları önerir, yönetici kontrol eder. Onaydan sonra ham metin silinir."],
  ["Yapay zekâ taslak yazar", "Yalnızca gizlenmiş metni görür. Her cümle için metinden bir dayanak göstermek zorundadır."],
  ["Kod dayanakları denetler", "Dayanak metinde birebir geçmiyorsa veya özette metinde olmayan bir sayı ya da mahalle varsa karar yayımlanamaz."],
  ["Yönetici onaylar", "Özeti metinle karşılaştırır, gerekirse düzeltir. Onay ve düzeltmeler silinemeyen bir kayda yazılır."],
];

export default function Sayfa() {
  return (
    <div className="max-w-[68ch]">
      <h1 className="text-3xl sm:text-4xl">Nasıl çalışır?</h1>
      <p className="mt-3">
        Meclis Radarı, meclis kararlarını sade Türkçeye çevirmeyi deneyen bir ders projesidir. Buradaki belediye, mahalleler ve kararlar kurgusaldır.
      </p>
      <h2 className="mt-8 text-2xl">Bir karar buraya nasıl gelir?</h2>
      <ol className="mt-4 list-decimal space-y-4 pl-6 marker:font-bold marker:text-ana">
        {ADIMLAR.map(([b, a]) => (
          <li key={b} className="pl-1">
            <h3 className="text-lg">{b}</h3>
            <p>{a}</p>
          </li>
        ))}
      </ol>
      <h2 className="mt-8 text-2xl">Neye güvenmemelisiniz?</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6">
        <li>Denetim, dayanağın metinde bulunduğunu kanıtlar; özetin onu doğru yorumladığını kanıtlamaz. O kontrol yöneticidedir.</li>
        <li>“Belirtilmemiş”, bilginin karar metninde yazmadığı anlamına gelir. Başka bir belgede yazıyor olabilir.</li>
        <li>Hukuki bir işlem yapmadan önce kararın aslına bakın.</li>
      </ul>
    </div>
  );
}
