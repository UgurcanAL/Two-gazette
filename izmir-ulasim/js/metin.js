// Rota verisinden metin üretme ve YZ metnini denetleme
export const sa = t => String(Math.floor(((t % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((t % 60) + 60) % 60).padStart(2, '0');
const TUR = { otobus: 'numaralı otobüse', metro: 'hattına', tramvay: 'hattına', izban: 'trenine' };
/** YZ'ye giden tek veri budur: konum koordinatı ve kişisel bilgi içermez. */
export function ozet(N, r, a, b, azYuru) {
  return { nereden: a, nereye: b, cikis: sa(r.cikis), varis: sa(r.varis), toplam_dk: r.varis - r.cikis, aktarma: r.aktarma, yurume_dk: r.yuru, az_yurume_modu: azYuru,
    adimlar: r.adimlar.map(x => x.tip === 'yuru' ? { yuru_dk: x.dk, metre: x.m, hedef: x.nereye === null ? b : N.D[x.nereye][0] }
      : { hat: x.hat, arac: x.tur, yon: x.yon, binis: N.D[x.bin][0], kalkis: (x.tahmini ? 'yaklaşık ' : '') + sa(x.kalkis), inis: N.D[x.in][0], varis: sa(x.varis), durak_sayisi: x.ii - x.bi }) };
}
export function sablon(o) {
  const c = [`${o.nereden} ile ${o.nereye} arası yaklaşık ${o.toplam_dk} dakika sürüyor${o.aktarma ? `, ${o.aktarma} aktarma var` : ', aktarma yok'}.`]; let ilk = true;
  for (const x of o.adimlar) if (x.hat) {
    const ad = `${x.hat} ${TUR[x.arac]}`;
    c.push(`${ilk ? 'Önce' : 'Sonra'} "${x.binis}" durağından saat ${x.kalkis} seferiyle ${ad} (${x.yon} yönü) binin, ${x.durak_sayisi} durak sonra "${x.inis}" durağında inin.`); ilk = false;
  }
  c.push(`Varış saatiniz yaklaşık ${o.varis}, toplam yürüme ${o.yurume_dk} dakika.`); return c.join(' ');
}
/** YZ metnindeki her sayı (hat no, saat, dakika) rota verisinde geçmeli; geçmiyorsa metin kullanılmaz. */
export function sayilarUygun(metin, o) {
  const al = s => (s.match(/\d+(?::\d+)?/g) || []).map(x => x.replace(/^0+(?=\d)/, ''));
  const izin = new Set(al(JSON.stringify(o))); return al(metin).every(x => izin.has(x));
}
