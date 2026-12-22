// Yer adı arama ve YZ olmadan soru çözme (yedek yol)
export const sade = s => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
// Bilinen yerler: [aranan adlar, görünen ad, durak kodu]. Konum, resmî durak verisinden alınır.
const BILINEN = [
  ['konak|konak meydani|saat kulesi|kemeralti', 'Konak Meydanı', 'E10041'], ['bornova|bornova merkez|bornova meydan', 'Bornova', 'E30008'],
  ['karsiyaka|karsiyaka iskele|karsiyaka carsi', 'Karşıyaka', 'E20001'], ['alsancak|alsancak gar', 'Alsancak Gar', 'T3'],
  ['otogar|izotas|terminal|otobus terminali|izmir otogari', 'İzmir Otogarı', 'E32402'], ['havalimani|havaalani|adnan menderes|adnan menderes havalimani', 'Adnan Menderes Havalimanı', 'I31'],
  ['ege universitesi|ege uni|ege universitesi kampus', 'Ege Üniversitesi', 'E32476'], ['ege universitesi hastanesi|ege hastanesi', 'Ege Üniversitesi Hastanesi', 'E30255'],
  ['dokuz eylul universitesi hastanesi|dokuz eylul hastanesi|deu hastanesi|9 eylul hastanesi', 'Dokuz Eylül Üniversitesi Hastanesi', 'E50020'],
  ['tinaztepe|dokuz eylul universitesi|deu|deu tinaztepe|tinaztepe kampusu|dokuz eylul tinaztepe', 'DEÜ Tınaztepe Yerleşkesi', '@Tınaztepe Yerleşke Son Durak'],
  ['bostanli|bostanli iskele', 'Bostanlı İskele', 'E20026'], ['uckuyular|uckuyular iskele', 'Üçkuyular İskele', 'E50001'],
  ['fahrettin altay|f altay|altay', 'Fahrettin Altay', 'E51916'], ['halkapinar', 'Halkapınar', 'E10459'], ['basmane|basmane gar', 'Basmane', 'M4'],
  ['fuar izmir|fuar', 'Fuar İzmir (Gaziemir)', 'E14602'], ['kulturpark|lozan', 'Kültürpark', '@Kültürpark'], ['buca|sirinyer', 'Buca Şirinyer', 'I24'],
  ['gaziemir', 'Gaziemir', 'I29'], ['cigli', 'Çiğli', 'I9'], ['bayrakli', 'Bayraklı', 'I19'], ['menemen', 'Menemen', 'I4'], ['aliaga', 'Aliağa', 'I1'], ['torbali', 'Torbalı', 'I44'], ['selcuk', 'Selçuk', 'I48'],
  ['urla', 'Urla', 'E50605'], ['iyte|izmir yuksek teknoloji enstitusu', 'İYTE', 'E51518'], ['katip celebi|katip celebi universitesi|ikcu', 'Kâtip Çelebi Üniversitesi', 'E24238'],
  ['inciralti', 'İnciraltı', 'E50208'], ['teleferik|balcova teleferik', 'Balçova Teleferik', 'E50174'], ['dogal yasam parki|sasali dogal yasam parki', 'Sasalı Doğal Yaşam Parkı', 'E21271'],
  ['bayrakli sehir hastanesi|sehir hastanesi', 'Bayraklı Şehir Hastanesi', '@Teknik Servis'], ['asansor|tarihi asansor', 'Tarihi Asansör', 'E10172'], ['evka 3', 'Evka-3', 'M12'], ['balcova', 'Balçova', '@Balçova'], ['narlidere', 'Narlıdere', '@Narlıdere Kaymakamlık'],
];
const baslik = s => s.toLocaleLowerCase('tr').replace(/(^|[\s.(-])(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase('tr'));
export function yerDizini(duraklar, mahalleler) {
  const V = [], kod = new Map(duraklar.map(d => [d[4], d]));
  for (const [ad, g, k] of BILINEN) {
    const d = k[0] === '@' ? duraklar.find(x => x[0] === k.slice(1)) : kod.get(k);
    if (d) for (const a of ad.split('|')) V.push({ ad: g, alt: '', lat: d[1], lon: d[2], ara: sade(a), p: 30 });
  }
  const TUR = { m: 'Metro', i: 'İZBAN', t: 'Tramvay' };
  for (const d of duraklar) if (d[3] !== 'o') V.push({ ad: d[0], alt: TUR[d[3]] + ' istasyonu', lat: d[1], lon: d[2], ara: sade(d[0]), p: 20 });
  for (const [m, i, lat, lon] of mahalleler) V.push({ ad: baslik(m), alt: 'Mahalle, ' + baslik(i), lat, lon, ara: sade(m), ilce: sade(i), p: 12 });
  const grup = new Map();
  for (const d of duraklar) if (d[3] === 'o') { const k = d[0] + Math.round(d[1] * 80) + ',' + Math.round(d[2] * 80); if (!grup.has(k)) { grup.set(k, 1); V.push({ ad: d[0], alt: 'Otobüs durağı', lat: d[1], lon: d[2], ara: sade(d[0]), p: 5 }); } }
  return V;
}
export function yerAra(dizin, metin, n = 6) {
  const q = sade(metin).replace(/\b(mahallesi|mah|semti|ilcesi)\b/g, '').replace(/\s+/g, ' ').trim(); if (q.length < 2) return [];
  const kel = q.split(' '), s = [];
  for (const y of dizin) {
    let p = 0; const hepsi = y.ara + (y.ilce ? ' ' + y.ilce : '');
    if (y.ara === q) p = 100;
    else if (kel.length > 1 && hepsi === q || y.ilce && y.ilce + ' ' + y.ara === q) p = 95;
    else if (y.ara.startsWith(q + ' ')) p = 62;
    else if (y.ara.startsWith(q)) p = 50;
    else if (kel.every(k => (' ' + hepsi).includes(' ' + k))) p = 45;
    if (p) s.push([p + y.p - Math.min(9, Math.abs(y.ara.length - q.length) / 3), y]);
  }
  s.sort((a, b) => b[0] - a[0]); const cik = [], gor = new Set();
  for (const [p, y] of s) { const k = y.ad + y.alt + y.lat.toFixed(2) + y.lon.toFixed(2); if (!gor.has(k)) { gor.add(k); cik.push({ ...y, puan: p }); if (cik.length >= n) break; } }
  return cik;
}
/** Tam ad bulunamazsa baştaki sözcükleri atarak arar ("İzmir Adnan Menderes Havalimanı" gibi). */
export function yerBul(dizin, metin) {
  for (let w = metin.trim().split(/\s+/); w.length; w = w.slice(1)) { const v = yerAra(dizin, w.join(' ')); if (v.length) return v; }
  return [];
}
const BURASI = /^(bura|buradan|burasi|konumum|konumumdan|bulundugum yer|bulundugum yerden|su an oldugum yer)$/;
export const burasiMi = s => BURASI.test(sade(s || ''));
function ekSoy(dizin, ham) {   // "Konak'a", "Bornovaya", "Kampüse" -> en iyi eşleşen yalın hâl
  const [on] = ham.trim().split(/['’`](?=\p{L}{1,4}$)/u); if (on !== ham.trim()) return on;
  const a = [ham.trim()]; for (const r of [/(ya|ye|na|ne)$/i, /(a|e)$/i, /(sına|sine|suna|süne)$/i]) if (r.test(ham.trim())) a.push(ham.trim().replace(r, ''));
  if (/[ğg][ae]$/i.test(ham.trim())) a.push(ham.trim().replace(/[ğg][ae]$/i, "k"));
  if (/(na|ne)$/i.test(ham.trim())) a.push(ham.trim().replace(/n[ae]$/i, ''));
  let en = null; for (const x of a) { const y = yerAra(dizin, x, 1)[0]; if (y && (!en || y.puan > en[0])) en = [y.puan, x]; }
  return en ? en[1] : ham.trim();
}
const GUN = { pazar: 0, pazartesi: 1, sali: 2, carsamba: 3, persembe: 4, cuma: 5, cumartesi: 6 };
export function kuralIleAnla(dizin, soru) {
  const n = sade(soru), r = { nereden: '', nereye: '', saat: '', gun: '', varisa_gore: /\bkadar\b|varmam|varmali|yetis|orada olma/.test(n), erisilebilir: /engelli|tekerlekli|erisilebilir|bebek araba|az yuru|yuruyemi|yasli/.test(n) };
  let m = soru.match(/(?:saat\s*)?(\d{1,2})[:.](\d{2})/i) || soru.match(/(?:saat|sabah|akşam|öğlen|gece)\s+(?:saat\s*)?(\d{1,2})(?!\d)/i);
  if (m && +m[1] < 24 && +(m[2] || 0) < 60) { let h = +m[1]; if (/akşam|öğleden sonra/i.test(soru) && h < 12) h += 12; r.saat = String(h).padStart(2, '0') + ':' + (m[2] || '00'); }
  if (/\byarin\b/.test(n)) r.gun = 'yarın'; else for (const g in GUN) if (new RegExp('\\b' + g + '\\b(?! yeri)').test(n)) r.gun = g;
  let t = soru.replace(/(?:saat\s*)?\d{1,2}[:.]\d{2}\s*['’]?(?:d[ae]|t[ae])?/gi, ' ').replace(/(^|\s)(saat|sabah|akşam|öğlen|gece)\s+(saat\s*)?\d{1,2}(['’]?[dt][ae])?(?=\s|$)/gi, ' ')
    .replace(/(^|\s)(yarın|bugün|şimdi|pazartesi|salı|çarşamba|perşembe|cumartesi|cuma|pazar)( günü)?(?=[\s,]|$)/gi, ' ').replace(/[?!,]/g, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(/\s+(nas[ıi]l|gid|git|ula[şs]|hangi|ne ile|neyle|kaç|en |otobüs|metro ile|var mı|tekerlekli|engelli|bebek|az yürü|[iİ]stiyorum|gel).*$/i, '');
  const k = t.split(' ');
  for (let i = 0; i < k.length; i++) {
    const a = k[i].match(/^(.*?)['’`]?(n?[dt][ae]n)$/iu);
    if (a && a[1].length > 1 && i + 1 < k.length) {
      let on = [...k.slice(0, i), a[1]].join(' '); const tam = [...k.slice(0, i), k[i].replace(/['’`]?[dt][ae]n$/iu, '')].join(' ');
      if (burasiMi([...k.slice(0, i + 1)].join(' '))) on = 'konumum';
      else { const p = yerAra(dizin, tam, 1)[0], q = yerAra(dizin, on, 1)[0]; if (p && (!q || p.puan >= q.puan)) on = tam; }
      // "Tekerlekli sandalyeyle Buca" gibi: tamamı bulunamazsa baştaki sözcükleri at
      if (!burasiMi(on)) for (let w = on.split(' '); w.length; w = w.slice(1)) if (yerAra(dizin, w.join(' '), 1).length) { on = w.join(' '); break; }
      r.nereden = on; r.nereye = ekSoy(dizin, k.slice(i + 1).join(' ')); return r;
    }
  }
  if (t) { r.nereden = 'konumum'; r.nereye = ekSoy(dizin, t); }
  return r;
}
/** "yarın", "cumartesi" -> bugünden kaç gün sonra */
export function gunFarki(gun, bugun) { const g = sade(gun || ''); if (g === 'yarin') return 1; return g in GUN ? (GUN[g] - bugun + 7) % 7 : 0; }
