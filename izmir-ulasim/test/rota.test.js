import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { agKur, rotaBul, varisaGore } from '../js/rota.js'; import { yerDizini, yerAra, yerBul, kuralIleAnla, gunFarki } from '../js/yer.js';
const oku = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const N = agKur(oku('ag.json')), Y = yerDizini(N.D, oku('yerler.json')), yer = a => yerAra(Y, a, 1)[0];
const sa = t => String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
const PAR = [['Bornova', 'Konak'], ['Karşıyaka', 'Buca'], ['Otogar', 'Alsancak'], ['Havalimanı', 'Bostanlı'], ['Tınaztepe', 'Konak'], ['Konak', 'Tınaztepe'], ['Urla', 'Bornova'], ['Selçuk', 'Aliağa'], ['Balçova', 'Evka 3'], ['Çiğli', 'Şehir hastanesi'], ['Narlıdere', 'Halkapınar']];
test('her rota tutarlı: saatler ileri akar, sefer tarifede var', () => {
  for (const [a, b] of PAR) for (const [t0, gun] of [[540, 3], [1100, 6], [5, 2], [1430, 0]]) for (const azYuru of [false, true]) {
    const { secenekler } = rotaBul(N, yer(a), yer(b), t0, gun, { azYuru }); assert.ok(secenekler.length, `${a}>${b} ${t0}`);
    for (const r of secenekler) { let t = r.cikis; assert.ok(t >= t0, 'geçmişte çıkış');
      for (const x of r.adimlar) if (x.tip === 'yuru') t += x.dk; else {
        assert.ok(x.kalkis >= t, `${a}>${b} ${r.hatlar}: ${sa(x.kalkis)} < ${sa(t)}`); assert.ok(x.varis >= x.kalkis && x.ii > x.bi);
        assert.ok(N.kalkislar(x.j, gun).includes(x.kalkis - N.P[x.j].o[x.bi])); t = x.varis; }
      assert.equal(t, r.varis); }
  }
});
test('bilinen doğrular', () => {
  assert.ok(rotaBul(N, yer('Bornova'), yer('Konak'), 540, 3).secenekler.some(r => r.hatlar.join() === 'Metro M1'));
  assert.ok(rotaBul(N, yer('Aliağa'), yer('Karşıyaka'), 540, 3).secenekler.some(r => r.hatlar.includes('İZBAN')));
});
test('az yürüme modu yürümeyi artırmaz', () => { let n = 0, z = 0; for (const [a, b] of PAR) { n += rotaBul(N, yer(a), yer(b), 540, 3).secenekler[0].yuru; z += rotaBul(N, yer(a), yer(b), 540, 3, { azYuru: true }).secenekler[0].yuru; } assert.ok(z < n, `${z} ${n}`); });
test('varışa göre arama geç kalmaz, gereksiz erken de çıkmaz', () => { for (const [a, b] of PAR) for (const son of [540, 1140]) {
  const { secenekler: s } = varisaGore(N, yer(a), yer(b), son, 3); assert.ok(s.length, a + b); for (const r of s) assert.ok(r.varis <= son);
  const sonra = rotaBul(N, yer(a), yer(b), Math.max(...s.map(r => r.cikis)) + 31, 3).secenekler; assert.ok(sonra.every(r => r.varis > son), `${a}>${b}: daha geç çıkış vardı`); } });
test('soru çözme', () => {
  const v = [["Bornova'dan Konak'a nasıl giderim?", 'Bornova', 'Konak Meydanı'], ['bornovadan konaga nasil giderim', 'Bornova', 'Konak Meydanı'], ['Karşıyakadan Havalimanına hangi otobüs gider', 'Karşıyaka', 'Adnan Menderes Havalimanı'],
    ["Üçkuyular'dan Ege Üniversitesi'ne yarın 08:30'da nasıl giderim?", 'Üçkuyular İskele', 'Ege Üniversitesi'], ['Otogardan Alsancağa', 'İzmir Otogarı', 'Alsancak Gar'], ['Tekerlekli sandalyeyle Buca\'dan Alsancak\'a nasıl giderim', 'Buca Şirinyer', 'Alsancak Gar']];
  for (const [s, a, b] of v) { const r = kuralIleAnla(Y, s); assert.equal(yer(r.nereden)?.ad, a, s + JSON.stringify(r)); assert.equal(yer(r.nereye)?.ad, b, s + JSON.stringify(r)); }
  const r = kuralIleAnla(Y, v[3][0]); assert.equal(r.saat, '08:30'); assert.equal(r.gun, 'yarın'); assert.equal(gunFarki('cumartesi', 2), 4);
  assert.equal(kuralIleAnla(Y, 'Konak’a nasıl giderim').nereden, 'konumum'); assert.ok(kuralIleAnla(Y, v[5][0]).erisilebilir);
});
if (process.env.GOSTER) for (const [a, b] of PAR) { const t = performance.now(), r = rotaBul(N, yer(a), yer(b), 540, 3); console.log(`\n${a} > ${b} ${(performance.now() - t).toFixed(0)}ms`); for (const x of r.secenekler) console.log('  ', sa(x.cikis), sa(x.varis), 'yürü', x.yuru, x.adimlar.filter(q => q.tip === 'arac').map(q => `${q.hat} ${N.D[q.bin][0]} ${sa(q.kalkis)}>${N.D[q.in][0]} ${sa(q.varis)}`).join(' | ')); }

test('kadar -> varışa göre', () => { assert.ok(kuralIleAnla(Y, "Alsancak'tan Havalimanına 19:00'a kadar varmam lazım").varisa_gore); assert.ok(!kuralIleAnla(Y, "Alsancak'tan Havalimanına 19:00'da").varisa_gore); });
test('şehir adı eklenmiş yer bulunur', () => assert.equal(yerBul(Y, 'İzmir Adnan Menderes Havalimanı')[0].ad, 'Adnan Menderes Havalimanı'));
