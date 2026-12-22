import { BILGI_YOK, type YayindakiKarar } from "./tipler";
import { dayanakGecerli, dayanaksizOgeler } from "./denetim";
import { otomatikMaskele } from "./maskele";
import { kelimeler, tarihYaz } from "./metin";

export type HamParca = { cumle: string; kararNo: string; dayanak: string };
export type Parca = HamParca & { kararId: number; baslik: string };
export type Uretici = (soru: string, kararlar: YayindakiKarar[]) => Promise<HamParca[]>;
export type Yanit =
  | { bulundu: true; parcalar: Parca[]; yontem: "yapay_zeka" | "anahtar_kelime" }
  | { bulundu: false; mesaj: typeof BILGI_YOK };

const EN_COK_KARAR = 40;
const YOK: Yanit = { bulundu: false, mesaj: BILGI_YOK };

/** Yanıtın her cümlesini kaynağıyla karşılaştırır; doğrulanamayan cümle kullanıcıya gösterilmez. */
export function parcalariDogrula(ham: HamParca[], kararlar: YayindakiKarar[]): Parca[] {
  return ham.flatMap((p) => {
    const k = kararlar.find((x) => x.kararNo === p.kararNo.trim());
    if (!k || !p.cumle.trim() || !dayanakGecerli(k.metin, p.dayanak)) return [];
    if (dayanaksizOgeler(p.cumle, `${k.metin} ${k.kararNo} ${tarihYaz(k.tarih)}`).length) return [];
    return [{ ...p, kararNo: k.kararNo, kararId: k.id, baslik: k.islenmis.baslik }];
  });
}

export async function sor(soru: string, kararlar: YayindakiKarar[], uretici: Uretici | null): Promise<Yanit> {
  const s = otomatikMaskele(soru.replace(/\s+/g, " ").trim());
  if (!s || !kararlar.length) return YOK;
  let ham: HamParca[];
  if (uretici) {
    const aday =
      kararlar.length <= EN_COK_KARAR
        ? kararlar
        : [...kararlar].sort((a, b) => kapsama(terimler(s), b) - kapsama(terimler(s), a)).slice(0, EN_COK_KARAR);
    ham = await uretici(s, aday);
  } else ham = anahtarKelimeYaniti(s, kararlar);
  const parcalar = parcalariDogrula(ham, kararlar);
  return parcalar.length ? { bulundu: true, parcalar, yontem: uretici ? "yapay_zeka" : "anahtar_kelime" } : YOK;
}

/* ---- Demo modu: yapay zekâsız, alıntıya dayalı arama ---- */

const DOLGU = new Set(
  (
    "acaba ama ancak ait alinan alindi alinmis aldi ayrildi ayrilan ayrilmis bana bazi belediye belediyesi belediyenin belediyesinin ben beni benim bir bu bunun cok da daha " +
    "de diye edildi edilen edilecek eder en evet gibi gore hakkinda hangi hangisi hangileri hani hic icin icinde ile ilgili ilgilendiren ilgilendiriyor ise iste kac kadar " +
    "karar kararda karari kararin kararla kararlar kararlarda kararlari kim kimler mahalle mahallede mahallesi mahallesinde mahallesinin mahallesine mahalleler mahallelerde " +
    "mahallem mahallemde meclis meclisi mecliste mi mu ne neden nedir neler nerede nereye nasil nicin niye o olacak olan olarak oldu olur olursa mudur midir " +
    "ornek orneksehir ornesehir sey sonra su var varmi ve veya ya yapildi yapilacak yapilan yapiliyor yapti yeni yok zaman gelecek gelir geldi verildi verilen verilecek verdi " +
    "tarih tarihte tarihinde alinacak basliyor baslayacak bitecek etkiler etkileyecek etkiliyor bilgi goster soyle anlat diyor diyorsun numarali nolu lira liraya liradir tl"
  ).split(" "),
);
const BUTCE = /^(butce|para|maliyet|tutar|odenek)/;
const OYLAMA = /^(oy|oylama|oylandi|oybirligi|oycoklugu|kabul|ret|reddedildi|cogunluk)/;

export const terimler = (s: string) => [...new Set(kelimeler(s).filter((k) => k.length > 1 && !DOLGU.has(k)))];

/** Kaba Türkçe kök eşleştirme: ortak baş kısım yeterince uzunsa aynı sözcük say ("parkı" ~ "park"). */
export function kokEslesir(a: string, b: string): boolean {
  if (a === b) return true;
  const kisa = Math.min(a.length, b.length);
  if (kisa < 3 || /\d/.test(a + b)) return false;
  if (kisa === 3 && Math.abs(a.length - b.length) > 3) return false;
  const gerekli = Math.min(kisa, 5);
  return a.slice(0, gerekli) === b.slice(0, gerekli);
}

const sozcukler = (k: YayindakiKarar) => [
  ...new Set(kelimeler([k.kararNo, k.metin, k.islenmis.baslik, ...k.islenmis.ozet.map((o) => o.cumle)].join(" "))),
];

function kapsama(t: string[], k: YayindakiKarar): number {
  if (!t.length) return 0;
  const s = sozcukler(k);
  return t.filter((x) => s.some((y) => kokEslesir(x, y))).length / t.length;
}

function anahtarKelimeYaniti(soru: string, kararlar: YayindakiKarar[]): HamParca[] {
  const noSoruldu = kararlar.filter((k) => soru.includes(k.kararNo));
  const kaynak = noSoruldu.length ? noSoruldu : kararlar;
  const hepsi = terimler(soru).filter((t) => !noSoruldu.some((k) => k.kararNo.split("/").includes(t)));
  const butceSorusu = hepsi.some((t) => BUTCE.test(t));
  const oySorusu = hepsi.some((t) => OYLAMA.test(t));
  const t = hepsi.filter((x) => !BUTCE.test(x) && !OYLAMA.test(x));
  if (!t.length && !noSoruldu.length) return [];

  // Tek bir sözcük bile hiçbir kararda geçmiyorsa soru büyük olasılıkla kapsam dışıdır: tahmin etme.
  if (t.some((x) => !kaynak.some((k) => kapsama([x], k) > 0))) return [];

  const puanli = kaynak
    .filter((k) => (!butceSorusu || k.islenmis.butce) && (!oySorusu || k.islenmis.oylama))
    .map((k) => ({ k, p: t.length ? kapsama(t, k) : 1 }))
    .filter((x) => (t.length <= 2 ? x.p === 1 : x.p >= 0.75))
    .sort((a, b) => b.p - a.p);
  const enIyi = puanli.filter((x) => x.p === puanli[0].p).slice(0, 4);

  return enIyi.flatMap(({ k }) => {
    const v = k.islenmis;
    if (butceSorusu && v.butce) return [{ cumle: `Kararda geçen tutar: ${v.butce.tutar}.`, kararNo: k.kararNo, dayanak: v.butce.dayanak }];
    if (oySorusu && v.oylama) return [{ cumle: `Oylama sonucu: ${v.oylama.sonuc}.`, kararNo: k.kararNo, dayanak: v.oylama.dayanak }];
    const aday = [...v.ozet, ...v.etki.map((e) => ({ cumle: e.aciklama, dayanak: e.dayanak }))]
      .map((o, i) => {
        const s = kelimeler(`${o.cumle} ${o.dayanak}`);
        return { o, i, p: t.filter((x) => s.some((y) => kokEslesir(x, y))).length };
      })
      .sort((a, b) => b.p - a.p || a.i - b.i);
    return aday
      .slice(0, enIyi.length === 1 ? 2 : 1)
      .map(({ o }) => ({ cumle: o.cumle, kararNo: k.kararNo, dayanak: o.dayanak }));
  });
}
