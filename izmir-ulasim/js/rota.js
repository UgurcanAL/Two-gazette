// Rota motoru: tur tabanlı toplu taşıma araması (RAPTOR). Tarayıcıda ve Node'da çalışır.
const YUR = 75;          // m/dk yürüme hızı
const DOLAMBAC = 1.3;    // kuş uçuşu -> sokak mesafesi tahmini
const RAD = Math.PI / 180;
export function mesafe(a, b, c, d) {
  const x = (d - b) * RAD * Math.cos((a + c) / 2 * RAD), y = (c - a) * RAD;
  return Math.sqrt(x * x + y * y) * 6371000;
}
export const yurumeDk = m => Math.max(1, Math.round(m * DOLAMBAC / YUR));
export const program = gun => gun === 0 ? 2 : gun === 6 ? 1 : 0;   // Date.getDay() -> hafta içi/Cmt/Paz

export function agKur(ag) {
  const D = ag.duraklar, P = ag.desenler, H = 0.005, izgara = new Map();
  D.forEach((d, i) => { const k = Math.floor(d[1] / H) + ',' + Math.floor(d[2] / H); izgara.has(k) ? izgara.get(k).push(i) : izgara.set(k, [i]); });
  function yakin(lat, lon, r) {
    const n = Math.ceil(r / 430), y = Math.floor(lat / H), x = Math.floor(lon / H), s = [];
    for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++)
      for (const i of izgara.get((y + a) + ',' + (x + b)) || []) { const m = mesafe(lat, lon, D[i][1], D[i][2]); if (m <= r) s.push([i, m]); }
    return s.sort((p, q) => p[1] - q[1]);
  }
  const gecen = D.map(() => []);
  P.forEach((p, j) => p.s.forEach((s, i) => gecen[s].push([j, i])));
  const komsu = new Map(), kalkis = new Map();
  const komsular = (s, r) => { const k = s + ':' + r; if (!komsu.has(k)) komsu.set(k, yakin(D[s][1], D[s][2], r).filter(x => x[0] !== s)); return komsu.get(k); };
  // Dünün gece seferleri + bugün + yarın, bugünün gece yarısına göre dakika
  function kalkislar(j, gun) {
    const k = j + ':' + gun; if (kalkis.has(k)) return kalkis.get(k);
    const K = P[j].k, v = [];
    for (const t of K[program((gun + 6) % 7)]) if (t + P[j].o.at(-1) >= 1440) v.push(t - 1440);
    v.push(...K[program(gun)]); for (const t of K[program((gun + 1) % 7)]) v.push(t + 1440);
    v.sort((a, b) => a - b); kalkis.set(k, v); return v;
  }
  return { D, P, yakin, gecen, komsular, kalkislar };
}
const ilk = (v, t) => { let a = 0, b = v.length; while (a < b) { const m = (a + b) >> 1; v[m] < t ? a = m + 1 : b = m; } return v[a]; };
const son = (v, t) => { let a = 0, b = v.length; while (a < b) { const m = (a + b) >> 1; v[m] <= t ? a = m + 1 : b = m; } return v[a - 1]; };

function tara(N, bas, hedef, t0, gun, azYuru, yasak) {
  const { D, P, gecen, komsular, kalkislar } = N, S = D.length, TUR = 4, INF = 1e9;
  const en = new Float64Array(S).fill(INF), rAktarma = azYuru ? 150 : 350;
  let onceki = new Map(); const turlar = [], hd = new Map(hedef); let enHedef = INF; const bulunan = [];
  for (const [s, m] of bas) { const t = t0 + yurumeDk(m); en[s] = t; onceki.set(s, { t, yuru: null }); }
  turlar.push(onceki);
  for (let k = 1; k < TUR; k++) {
    const sira = new Map(), binis = new Map();
    for (const s of onceki.keys()) for (const [j, i] of gecen[s]) if (!yasak.has(P[j].h) && (!sira.has(j) || i < sira.get(j))) sira.set(j, i);
    for (const [j, i0] of sira) {
      const p = P[j], v = kalkislar(j, gun); let kal = INF, bi = -1;
      for (let i = i0; i < p.s.length; i++) {
        const s = p.s[i];
        if (bi >= 0) { const t = kal + p.o[i]; if (t < en[s] && t < enHedef) { en[s] = t; binis.set(s, { t, j, bi, ii: i, kal }); } }
        const o = onceki.get(s);
        if (o) { const q = ilk(v, o.t + (k > 1 ? 1 : 0) - p.o[i]); if (q !== undefined && q < kal) { kal = q; bi = i; } }
      }
    }
    const yeni = new Map(); for (const [s, r] of binis) yeni.set(s, { t: r.t, binis: r, yuru: null });
    for (const [s, r] of binis) for (const [q, m] of komsular(s, rAktarma)) {
      const t = r.t + yurumeDk(m);
      if (t < en[q]) { en[q] = t; yeni.set(q, { t, binis: r, yuru: s, m }); }
    }
    turlar.push(yeni);
    let iyi = null;
    for (const [s, r] of binis) if (hd.has(s)) { const t = r.t + yurumeDk(hd.get(s)); if (t < enHedef) { enHedef = t; iyi = { s, r }; } }
    if (iyi) {   // geriye doğru izle
      const b = []; let r = iyi.r;
      for (let q = k; q >= 1; q--) { b.unshift({ j: r.j, bi: r.bi, ii: r.ii, kal: r.kal }); const o = turlar[q - 1].get(P[r.j].s[r.bi]); r = o.binis; }
      bulunan.push(b);
    }
    onceki = yeni; if (!yeni.size) break;
  }
  return bulunan;
}

function duzenle(N, b, bas, hedef, t0, gun) {
  const { D, P, kalkislar } = N, bm = new Map(bas), hm = new Map(hedef);
  // Aynı ilk araca en az yürüyerek binilecek durağı seç
  const f = b[0], pf = P[f.j];
  for (let i = 0; i < f.ii; i++) { const m = bm.get(pf.s[i]); if (m !== undefined && m < bm.get(pf.s[f.bi]) && t0 + yurumeDk(m) <= f.kal + pf.o[i]) f.bi = i; }
  const ara = b.map((x, i) => i + 1 < b.length ? mesafe(D[P[x.j].s[x.ii]][1], D[P[x.j].s[x.ii]][2], D[P[b[i + 1].j].s[b[i + 1].bi]][1], D[P[b[i + 1].j].s[b[i + 1].bi]][2]) : 0);
  const ayni = i => P[b[i].j].s[b[i].ii] === P[b[i + 1].j].s[b[i + 1].bi];
  // Boşuna beklememek için önceki araçları bağlantıyı kaçırmayacak en geç sefere kaydır
  for (let i = b.length - 2; i >= 0; i--) {
    const p = P[b[i].j], gec = b[i + 1].kal + P[b[i + 1].j].o[b[i + 1].bi] - 1 - (ayni(i) ? 0 : yurumeDk(ara[i])) - p.o[b[i].ii];
    const q = son(kalkislar(b[i].j, gun), gec); if (q !== undefined && q > b[i].kal) b[i].kal = q;
  }
  const m0 = bm.get(pf.s[f.bi]), l = b.at(-1), m1 = hm.get(P[l.j].s[l.ii]);
  const adimlar = []; let yuru = 0;
  const ekle = (dk, m, nereye) => { yuru += dk; adimlar.push({ tip: 'yuru', dk, m: Math.round(m * DOLAMBAC / 10) * 10, nereye }); };
  ekle(yurumeDk(m0), m0, pf.s[f.bi]);
  b.forEach((x, i) => {
    const p = P[x.j];
    adimlar.push({ tip: 'arac', j: x.j, hat: p.h, tur: p.t, yon: p.y, tahmini: !!p.e, bin: p.s[x.bi], in: p.s[x.ii], bi: x.bi, ii: x.ii, kalkis: x.kal + p.o[x.bi], varis: x.kal + p.o[x.ii] });
    if (i + 1 < b.length && !ayni(i)) ekle(yurumeDk(ara[i]), ara[i], P[b[i + 1].j].s[b[i + 1].bi]);
  });
  ekle(yurumeDk(m1), m1, null);
  const ar = adimlar.filter(a => a.tip === 'arac');
  return { adimlar, cikis: ar[0].kalkis - yurumeDk(m0), varis: ar.at(-1).varis + yurumeDk(m1), yuru, aktarma: ar.length - 1, hatlar: ar.map(a => a.hat) };
}

/** nereden/nereye: {lat, lon}; t0: gece yarısından dakika; gun: 0=Pazar. En fazla 3 seçenek döner. */
export function rotaBul(N, nereden, nereye, t0, gun, { azYuru = false } = {}) {
  const uzak = mesafe(nereden.lat, nereden.lon, nereye.lat, nereye.lon);
  const erisim = p => { for (const r of azYuru ? [350, 900, 2500] : [900, 2500]) { const v = N.yakin(p.lat, p.lon, r); if (v.length) return r === 2500 ? v.slice(0, 8) : v; } return []; };
  const bas = erisim(nereden), hedef = erisim(nereye);
  const yuruyerek = uzak * DOLAMBAC <= 1500 ? { dk: yurumeDk(uzak), m: Math.round(uzak * DOLAMBAC / 10) * 10 } : null;
  if (!bas.length || !hedef.length || uzak < 150) return { secenekler: [], yuruyerek };
  const hepsi = new Map(), dene = yasak => {
    for (const b of tara(N, bas, hedef, t0, gun, azYuru, yasak)) {
      const r = duzenle(N, b, bas, hedef, t0, gun), k = r.hatlar.join('>');
      if (!hepsi.has(k) || hepsi.get(k).varis > r.varis) hepsi.set(k, r);
    }
  };
  const puan = r => r.varis + r.aktarma * (azYuru ? 12 : 5) + r.yuru * (azYuru ? 2 : 0.5) - (r.cikis - t0) * 0.2;
  const sirali = () => [...hepsi.values()].sort((a, b) => puan(a) - puan(b));
  dene(new Set());
  const yasak = new Set();
  for (let i = 0; i < 4 && hepsi.size && hepsi.size < 9; i++) {
    const s = sirali().find(r => !r.hatlar.some(h => yasak.has(h))); if (!s) break;
    s.hatlar.forEach(h => yasak.add(h)); dene(new Set(yasak));
  }
  const s = sirali(); if (!s.length) return { secenekler: [], yuruyerek };
  // Her bakımdan daha iyi bir seçenek varken kötüsünü gösterme
  const kotu = r => s.some(q => q !== r && q.varis <= r.varis + 5 && (q.aktarma < r.aktarma && q.hatlar[0] === r.hatlar[0]
    || q.aktarma <= r.aktarma && q.yuru <= r.yuru && q.varis - q.cikis + 10 < r.varis - r.cikis));
  const enKisa = Math.min(...s.map(r => r.varis));
  return { secenekler: s.filter((r, i) => i === 0 || r.varis - enKisa <= 45 && !kotu(r)).slice(0, 3), yuruyerek };
}

/** En geç `son` dakikasında varan rotalar: kalkışı adım adım öne çekerek mümkün olan en geç çıkışı bulur. */
export function varisaGore(N, nereden, nereye, son, gun, enErken = 0, secim = {}) {
  let yuruyerek = null;
  for (let t = son - 10; t >= Math.max(enErken, son - 300); t -= 10) {
    const r = rotaBul(N, nereden, nereye, t, gun, secim); yuruyerek = r.yuruyerek;
    const s = r.secenekler.filter(x => x.varis <= son); if (s.length) return { secenekler: s, yuruyerek };
  }
  return { secenekler: [], yuruyerek };
}
