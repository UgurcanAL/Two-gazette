import { agKur, rotaBul, varisaGore } from './rota.js';
import { yerDizini, yerBul, kuralIleAnla, burasiMi, gunFarki } from './yer.js';
import { sa, ozet, sablon, sayilarUygun } from './metin.js';
const $ = s => document.querySelector(s), RENK = { otobus: '#b3261e', metro: '#0038ef', tramvay: '#26702a', izban: '#6b35a8' };
const el = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c.filter(x => x != null)); return e; };
const getir = f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
const ORNEK = ["Bornova'dan Konak'a nasıl giderim?", "Havalimanından Bostanlı'ya nasıl giderim?", "Tekerlekli sandalyeyle Buca'dan Alsancak'a yarın 10:00'da nasıl giderim?"];
let N, Y, duyurular, cizgiler, istek = 0, canliZaman, durumR = null;

const harita = L.map('harita', { zoomControl: false }).setView([38.42, 27.14], 12);
L.control.zoom({ position: 'topright' }).addTo(harita);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıcıları' }).addTo(harita);
const rotaK = L.layerGroup().addTo(harita), canliK = L.layerGroup().addTo(harita);

const yuklendi = Promise.all([getir('data/ag.json'), getir('data/yerler.json'), getir('data/duyurular.json')]).then(([a, y, d]) => { N = agKur(a); Y = yerDizini(N.D, y); duyurular = d; });
yuklendi.catch(() => durum('Ulaşım verisi yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.', true));
const durum = (m, h) => { $('#durum').textContent = m; $('#durum').className = h ? 'hata' : ''; };

function simdi() {   // Cihaz nerede olursa olsun İzmir saati
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Istanbul', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { dk: +p.hour * 60 + +p.minute, gun: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), tarih: `${p.year}-${p.month}-${p.day}` };
}
async function yz(govde, ms = 10000) {
  try { const r = await fetch('api/asistan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(govde), signal: AbortSignal.timeout(ms) }); return r.ok ? await r.json() : null; } catch { return null; }
}
const konum = () => new Promise((ok, ret) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok({ ad: 'Bulunduğunuz yer', lat: p.coords.latitude, lon: p.coords.longitude }), ret, { timeout: 10000, enableHighAccuracy: true }) : ret());

async function sor(soru) {
  const no = ++istek; $('#sor').disabled = true; $('#ornekler').hidden = true; temizle(); durum('Sorunuz inceleniyor…');
  try {
    await yuklendi;
    const kural = kuralIleAnla(Y, soru); let a = await yz({ is: 'anla', soru }); if (no !== istek) return;
    if (a?.konu_disi) return durum('Ben yalnızca İzmir içi toplu taşıma sorularını cevaplayabiliyorum. Nereden nereye gideceğinizi yazar mısınız?', true);
    if (!a || !a.nereye) a = kural;
    if (!a.nereye) return durum('Nereye gideceğinizi anlayamadım. Şöyle deneyin: "Bornova\'dan Konak\'a nasıl giderim?"', true);
    if (a.erisilebilir) $('#az').checked = true;
    let nereden, adayA = [];
    if (!a.nereden || burasiMi(a.nereden) || a.nereden === 'konumum') {
      durum('Çıkış yeriniz için konum izni isteniyor…');
      try { nereden = await konum(); } catch { return durum(`Konumunuza ulaşamadım. Nereden çıkacağınızı da yazın: "Bornova'dan ${a.nereye}..."`, true); }
      if (no !== istek) return;
      if (!N.yakin(nereden.lat, nereden.lon, 2500).length) return durum('Bulunduğunuz yerin yakınında İzmir toplu taşıma durağı yok. Çıkış yerini yazarak sorun.', true);
    } else { adayA = yerBul(Y, a.nereden); if (!adayA.length) return durum(`"${a.nereden}" adında bir yer bulamadım. Yakındaki bir mahalle, durak ya da istasyon adını deneyin.`, true); nereden = adayA[0]; }
    const adayB = yerBul(Y, a.nereye); if (!adayB.length) return durum(`"${a.nereye}" adında bir yer bulamadım. Yakındaki bir mahalle, durak ya da istasyon adını deneyin.`, true);
    const s = simdi(), fark = gunFarki(a.gun, s.gun), m = /^(\d{1,2}):(\d{2})$/.exec(a.saat || '');
    let t0 = m ? +m[1] * 60 + +m[2] : fark ? 480 : s.dk, ek = fark; if (m && !fark && t0 < s.dk - 5) ek = 1;
    durumR = { nereden, nereye: adayB[0], t0, gun: (s.gun + ek) % 7, ek, simdi: s, elle: !!m || fark > 0, varisa: !!m && !!a.varisa_gore };
    yerSec(adayA, adayB); await hesapla();
  } catch (e) { console.error(e); if (no === istek) durum('Bir sorun oluştu. Lütfen yeniden deneyin.', true); }
  finally { if (no === istek) $('#sor').disabled = false; }
}
function yerSec(A, B) {
  const k = $('#yerler'); k.replaceChildren(); k.hidden = false;
  for (const [ad, v, alan] of [['Nereden', A.length ? A : [durumR.nereden], 'nereden'], ['Nereye', B, 'nereye']]) {
    const s = el('select', { id: 'y-' + alan }); v.forEach((y, i) => s.append(el('option', { value: i, textContent: y.ad + (y.alt ? ` (${y.alt})` : '') })));
    s.onchange = () => { istek++; $('#sor').disabled = false; durumR[alan] = v[s.value]; hesapla(); }; k.append(el('div', {}, el('label', { htmlFor: s.id, textContent: ad }), s));
  }
}
function temizle() { clearInterval(canliZaman); rotaK.clearLayers(); canliK.clearLayers(); $('#secenekler').replaceChildren(); $('#cevap').hidden = true; }
async function hesapla() {
  const no = istek, d = durumR, az = $('#az').checked; temizle(); durum('');
  let { secenekler, yuruyerek } = d.varisa ? varisaGore(N, d.nereden, d.nereye, d.t0, d.gun, d.ek ? 0 : d.simdi.dk, { azYuru: az }) : rotaBul(N, d.nereden, d.nereye, d.t0, d.gun, { azYuru: az });
  let gec = false; if (d.varisa && !secenekler.length) { secenekler = rotaBul(N, d.nereden, d.nereye, d.ek ? 0 : d.simdi.dk, d.gun, { azYuru: az }).secenekler; gec = secenekler.length > 0; }
  const gunAd = d.ek === 0 ? '' : d.ek === 1 ? 'yarın ' : ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'][d.gun] + ' ';
  if (d.elle) durum((gec ? `${gunAd}${sa(d.t0)} saatine yetişen sefer bulamadım, en erken varanları gösteriyorum.` : d.varisa ? `${gunAd}en geç ${sa(d.t0)} varış için hesaplandı.` : `${gunAd}${sa(d.t0)} sonrası için hesaplandı.`).replace(/^./, c => c.toLocaleUpperCase('tr')));
  if (yuruyerek) durum(`${$('#durum').textContent} Yürüyerek yaklaşık ${yuruyerek.dk} dakika.`.trim());
  if (!secenekler.length) { if (!yuruyerek) durum('Bu iki yer arasında uygun sefer bulamadım. Başka bir saat ya da yakın bir durak deneyin.', true); return; }
  secenekler.forEach((r, i) => $('#secenekler').append(kart(r, i, d, secenekler)));
  sec(secenekler, 0);
  const o = ozet(N, secenekler[0], d.nereden.ad, d.nereye.ad, az), c = $('#cevap');
  const yazi = el('p', { textContent: sablon(o) }), not = el('small', { textContent: 'Cevap hazırlanıyor…' }); c.replaceChildren(yazi, not); c.hidden = false;
  const y = await yz({ is: 'acikla', rota: o }); if (no !== istek || durumR !== d || !yazi.isConnected) return;
  if (y?.metin && sayilarUygun(y.metin, o)) { yazi.textContent = y.metin; not.textContent = 'Rota resmî tarifeden hesaplandı, cümleleri yapay zekâ yazdı.'; }
  else not.textContent = 'Rota resmî tarifeden hesaplandı.';
}
const etiket = x => el('span', { className: 'hat ' + x.tur, textContent: x.hat });
function kart(r, i, d, hepsi) {
  const ar = r.adimlar.filter(x => x.tip === 'arac'), kalan = ar[0].kalkis - d.simdi.dk, h = el('div', { className: 'hatlar' });
  ar.forEach((x, k) => { if (k) h.append('›'); h.append(etiket(x)); });
  const b = el('button', { type: 'button', className: 'bas' }, h, el('span', { className: 'sure', textContent: `${r.varis - r.cikis} dk` }),
    el('span', { className: 'bilgi', textContent: `${sa(r.cikis)} çıkış, ${sa(r.varis)} varış · ${r.aktarma ? r.aktarma + ' aktarma' : 'aktarmasız'} · ${r.yuru} dk yürüme${!d.elle && kalan >= 0 && kalan < 90 ? ` · ilk araç ${kalan} dk sonra` : ''}` }));
  b.onclick = () => sec(hepsi, i);
  const ol = el('ol', { className: 'adimlar' }); let t = r.cikis;
  for (const x of r.adimlar) {
    if (x.tip === 'yuru') { ol.append(el('li', {}, el('time', { textContent: sa(t) }), el('p', { textContent: `${x.nereye === null ? d.nereye.ad : N.D[x.nereye][0] + ' durağına'} ${x.nereye === null ? 'için ' : ''}yürüyün (${x.dk} dk, ${x.m} m)` }))); t += x.dk; continue; }
    const g = new Date(Date.parse(d.simdi.tarih) + d.ek * 864e5).toISOString().slice(0, 10), du = x.tur === 'otobus' ? duyurular.filter(q => q[0] === x.hat && q[2] <= g && q[3] >= g) : [];
    ol.append(el('li', {}, el('time', { textContent: (x.tahmini ? '~' : '') + sa(x.kalkis) }), el('div', {}, el('p', {}, etiket(x), ` ${x.yon} yönü`), el('p', { textContent: `${N.D[x.bin][0]} → ${N.D[x.in][0]}` }),
      el('p', { className: 'k', textContent: `${x.ii - x.bi} durak, ${sa(x.varis)} iniş${x.tahmini ? '. Ring hattı: dönüş saati yaklaşıktır.' : ''}` }), ...du.map(q => el('p', { className: 'duyuru', textContent: 'ESHOT duyurusu: ' + q[1] }))))); t = x.varis;
  }
  return el('article', { className: 'secenek' }, b, ol);
}
function sec(hepsi, i) {
  document.querySelectorAll('.secenek').forEach((k, j) => { k.classList.toggle('acik', j === i); k.querySelector('.bas').setAttribute('aria-expanded', j === i); k.querySelector('.adimlar').hidden = j !== i; });
  ciz(hepsi[i]); canli(hepsi[i]);
}
function parca(cz, a, b) {   // güzergâh çizgisinin iki durak arasındaki kısmı
  const yakin = (p, bas) => { let e = bas, m = Infinity; for (let i = bas; i < cz.length; i++) { const u = (cz[i][0] - p[0]) ** 2 + ((cz[i][1] - p[1]) * .78) ** 2; if (u < m) { m = u; e = i; } } return e; };
  const i = yakin(a, 0), j = yakin(b, i); return [a, ...cz.slice(i, j + 1), b];
}
let cizim = 0;
async function ciz(r) {
  const no = ++cizim, d = durumR; if (!cizgiler && r.adimlar.some(x => x.tur === 'otobus')) { try { cizgiler = await getir('data/cizgiler.json'); } catch { cizgiler = null; } if (no !== cizim) return; }
  rotaK.clearLayers(); const P = s => [N.D[s][1], N.D[s][2]], tum = []; let son = [d.nereden.lat, d.nereden.lon];
  const uc = (p, ad, renk) => L.circleMarker(p, { radius: 9, color: '#14283a', weight: 3, fillColor: renk, fillOpacity: 1 }).bindTooltip(ad, { permanent: true, direction: 'top', offset: [0, -8], className: 'durakyazi' }).addTo(rotaK);
  for (const x of r.adimlar) {
    if (x.tip === 'yuru') { const h = x.nereye === null ? [d.nereye.lat, d.nereye.lon] : P(x.nereye); L.polyline([son, h], { color: '#14283a', weight: 4, dashArray: '1 8' }).addTo(rotaK); tum.push(son, h); son = h; continue; }
    const p = N.P[x.j], ds = p.s.slice(x.bi, x.ii + 1), cz = cizgiler?.[x.j];
    const yol = cz ? parca(cz, P(x.bin), P(x.in)) : ds.map(P);
    L.polyline(yol, { color: '#fff', weight: 9 }).addTo(rotaK); L.polyline(yol, { color: RENK[x.tur], weight: 5 }).addTo(rotaK); tum.push(...yol);
    ds.forEach((s, k) => { const u = k === 0 || k === ds.length - 1; L.circleMarker(P(s), { radius: u ? 6 : 3.5, color: RENK[x.tur], weight: 2, fillColor: '#fff', fillOpacity: 1 }).bindTooltip(`${N.D[s][0]} · ${k === 0 ? 'biniş' : u ? 'iniş' : x.hat}`, { className: 'durakyazi' }).addTo(rotaK); });
    son = P(x.in);
  }
  uc([d.nereden.lat, d.nereden.lon], d.nereden.ad, '#fff'); uc([d.nereye.lat, d.nereye.lon], d.nereye.ad, '#ffc24b');
  harita.fitBounds(tum, { padding: [45, 45], maxZoom: 16 });
}
let canliNo = 0;
function canli(r) {   // İzmir OpenAPI: resmî belgesi sınırlı; yanıt vermezse harita tarifeyle devam eder
  clearInterval(canliZaman); canliK.clearLayers(); const no = ++canliNo; if (durumR.ek > 0) return;
  const hat = [...new Set(r.adimlar.filter(x => x.tur === 'otobus').map(x => x.hat))]; if (!hat.length) return;
  const cek = async () => {
    const v = await Promise.all(hat.map(h => fetch('https://openapi.izmir.bel.tr/api/iztek/hatotobuskonumlari/' + encodeURIComponent(h), { signal: AbortSignal.timeout(8000) }).then(x => x.json()).then(x => (x.HatOtobusKonumlari || []).map(o => [h, o])).catch(() => [])));
    if (no !== canliNo) return; canliK.clearLayers(); const g = new Set();
    for (const [h, o] of v.flat()) { const y = parseFloat(String(o.KoorX).replace(',', '.')), x = parseFloat(String(o.KoorY).replace(',', '.')); if (!(y > 37 && y < 40 && x > 26 && x < 29) || g.has(o.OtobusId)) continue; g.add(o.OtobusId);
      L.marker([y, x], { icon: L.divIcon({ className: 'canli', html: el('span', { textContent: h }).outerHTML, iconSize: [40, 22] }), alt: `${h} hattı otobüsü`, zIndexOffset: 500 }).bindTooltip(`${h} hattı otobüsü, canlı konum (yönü belli değil)`).addTo(canliK); }
  };
  cek(); canliZaman = setInterval(() => { if (!document.hidden) cek(); }, 20000);
}
$('#form').onsubmit = e => { e.preventDefault(); const s = $('#soru').value.trim(); if (s) sor(s); else { durum('Önce nereden nereye gideceğinizi yazın.', true); $('#soru').focus(); } };
$('#soru').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#form').requestSubmit(); } };
$('#az').onchange = () => { if (durumR && !$('#sor').disabled) hesapla(); };
for (const o of ORNEK) $('#ornekler').append(el('button', { type: 'button', textContent: o, onclick: () => { $('#soru').value = o; sor(o); } }));
const q = new URLSearchParams(location.search).get('soru'); if (q) { $('#soru').value = q.slice(0, 300); sor(q.slice(0, 300)); }
