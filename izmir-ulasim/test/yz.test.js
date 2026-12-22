import test from 'node:test'; import assert from 'node:assert/strict'; import handler from '../api/asistan.js'; import { sayilarUygun, sablon } from '../js/metin.js';
const cagir = async (body, method = 'POST') => { const r = { h: {}, setHeader() {}, status(k) { this.k = k; return this; }, json(o) { this.o = o; return this; } }; await handler({ method, headers: { 'x-forwarded-for': Math.random() + '' }, body }, r); return r; };
const O = { nereden: 'Bornova', nereye: 'Konak', toplam_dk: 23, aktarma: 0, varis: '09:25', yurume_dk: 6, adimlar: [{ hat: '304', arac: 'otobus', yon: 'Konak', binis: 'A', inis: 'B', kalkis: '09:04', durak_sayisi: 9 }] };
test('uydurma sayı reddedilir, şablon geçer', () => { assert.ok(sayilarUygun('304 ile 9:04 seferine binin, 23 dakika.', O)); assert.ok(!sayilarUygun('305 numaraya binin.', O)); assert.ok(!sayilarUygun('Saat 09:14.', O)); assert.ok(sayilarUygun(sablon(O), O)); });
test('anahtar yoksa 503, varsa istek doğru kurulur', async () => {
  delete process.env.GEMINI_API_KEY; assert.equal((await cagir({ is: 'anla', soru: 'x' })).k, 503);
  process.env.GEMINI_API_KEY = 'deneme'; const f = globalThis.fetch; let g;
  try {
    globalThis.fetch = async (u, o) => { g = { u, o }; return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"nereye":"Konak"}' }] } }] })); };
    const r = await cagir({ is: 'anla', soru: "Konak'a" }); assert.equal(r.o.nereye, 'Konak'); assert.equal(g.o.headers['x-goog-api-key'], 'deneme'); assert.ok(!g.u.includes('deneme'));
    assert.equal((await cagir({ is: 'anla', soru: 'a'.repeat(301) })).k, 400); assert.equal((await cagir({}, 'GET')).k, 405);
    globalThis.fetch = async () => new Response('', { status: 429 }); assert.equal((await cagir({ is: 'anla', soru: 'x' })).k, 502);
  } finally { globalThis.fetch = f; delete process.env.GEMINI_API_KEY; }
});
