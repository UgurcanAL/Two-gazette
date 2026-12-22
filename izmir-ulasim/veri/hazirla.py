"""Ham açık veriyi uygulamanın kullandığı küçük JSON dosyalarına çevirir.
Kullanım: python3 hazirla.py HAM_KLASOR CIKTI_KLASORU
Ham dosyalar: bus.zip metro.zip tram.zip hat.json durak.json saat.json duyuru.csv izbanist.json izb/A_B.json"""
import sys, zipfile, io, csv, json, re, glob, collections, statistics, math
HAM, CIK = sys.argv[1], sys.argv[2]
def oku(z, f): return csv.DictReader(io.TextIOWrapper(z.open(f), 'utf-8-sig'))
def dk(s): h, m = s.split(':')[:2]; return int(h)*60+int(m)
def gece(t): return t+1440 if t < 240 else t   # 04:00 öncesi önceki işletme gününe ait
duraklar, no, desen = [], {}, []
def durak(kod, ad, lat, lon, tur):
    if kod not in no:
        no[kod] = len(duraklar); duraklar.append([ad.strip(), round(float(lat), 5), round(float(lon), 5), tur, kod])
    return no[kod]
def sadelestir(p, tol=0.00008):
    if len(p) < 3: return p
    tut = {0, len(p)-1}; yigin = [(0, len(p)-1)]
    while yigin:
        a, b = yigin.pop(); (y1, x1), (y2, x2) = p[a], p[b]; dy, dx = y2-y1, x2-x1; L = math.hypot(dy, dx); en, k = 0, None
        for i in range(a+1, b):
            y, x = p[i]; d = abs(dx*(y-y1)-dy*(x-x1))/L if L else math.hypot(y-y1, x-x1)
            if d > en: en, k = d, i
        if en > tol: tut.add(k); yigin += [(a, k), (k, b)]
    return [p[i] for i in sorted(tut)]

# --- Otobüs
z = zipfile.ZipFile(HAM+'/bus.zip')
sd = {r['stop_id']: r for r in oku(z, 'stops.txt')}
rn = {r['route_id']: r['route_short_name'] for r in oku(z, 'routes.txt')}
trips = {r['trip_id']: r for r in oku(z, 'trips.txt')}
ornek, gtfs_ilk = {}, collections.defaultdict(set)
for r in csv.reader(io.TextIOWrapper(z.open('stop_times.txt'), 'utf-8-sig')):
    t = trips.get(r[0])
    if not t: continue
    k = (rn[t['route_id']], int(t['direction_id']))
    if r[4] == '1': gtfs_ilk[k].add(r[1][:5])
    d = ornek.setdefault(k, {'shape': t['shape_id'], 'trips': collections.OrderedDict()})
    if r[0] in d['trips'] or len(d['trips']) < 9: d['trips'].setdefault(r[0], []).append((int(r[4]), r[3], dk(r[1])))
sekil = collections.defaultdict(list)
for r in oku(z, 'shapes.txt'): sekil[r['shape_id']].append((int(r['shape_pt_sequence']), float(r['shape_pt_lat']), float(r['shape_pt_lon'])))
saat = collections.defaultdict(lambda: [set(), set(), set()])
for x in json.load(open(HAM+'/saat.json'))['Data']:
    saat[str(x['HatNo']), int(x['Yon'])-1][int(x['Program'])-1].add(gece(dk(x['Saat'])))
hat = {str(x['HatNo']): x for x in json.load(open(HAM+'/hat.json'))['Data']}
cizgi, atlanan, duz, ters = {}, [], 0, 0
for k, kalk in sorted(saat.items()):
    if k not in ornek: atlanan.append(f'{k[0]}/{k[1]+1}'); continue
    api = {f'{t%1440//60:02d}:{t%60:02d}' for t in kalk[0]}
    duz += len(api & gtfs_ilk[k]); ters += len(api & gtfs_ilk.get((k[0], 1-k[1]), set()))
    s = [sorted(v) for v in ornek[k]['trips'].values()]; s = [v for v in s if len(v) == len(s[0])]
    dur = [durak('E'+c, sd[c]['stop_name'], sd[c]['stop_lat'], sd[c]['stop_lon'], 'o') for _, c, _ in s[0]]
    off = [round(statistics.median(v[i][2]-v[0][2] for v in s)) for i in range(len(dur))]
    h = hat.get(k[0], {}); son = duraklar[dur[-1]][0]
    cizgi[len(desen)] = sadelestir([(a, b) for _, a, b in sorted(sekil[ornek[k]['shape']])])
    desen.append(dict(h=k[0], a=h.get('HatAdi', ''), y=son, t='otobus', yn=k[1], s=dur, o=off, k=[sorted(v) for v in kalk]))
# Ring hatlarda dönüş saati yayımlanmıyor: otobüs varınca dönüşe geçer, saat tahmindir (e=1)
for (h, y) in sorted(saat):
    d = (h, 1-y)
    if d in saat or d not in ornek or (h, y) not in ornek or hat.get(h, {}).get('RingHatti') != 1: continue
    gid = next(x for x in desen if x['h'] == h and x['yn'] == y)
    v = sorted(next(iter(ornek[d]['trips'].values())))
    dur = [durak('E'+c, sd[c]['stop_name'], sd[c]['stop_lat'], sd[c]['stop_lon'], 'o') for _, c, _ in v]
    cizgi[len(desen)] = sadelestir([(a, b) for _, a, b in sorted(sekil[ornek[d]['shape']])])
    desen.append(dict(h=h, a=gid['a'], y=duraklar[dur[-1]][0], t='otobus', yn=1-y, e=1, s=dur, o=[x[2]-v[0][2] for x in v], k=[[t+gid['o'][-1] for t in g] for g in gid['k']]))
print('ring dönüşü', sum(1 for x in desen if x.get('e')))
print('otobüs yön', len(desen), 'durak sırası olmayan', atlanan); print('saat eşleşmesi düz', duz, 'ters', ters)

# --- Metro ve tramvay
def gtfs_ray(dosya, tur, onek):
    z = zipfile.ZipFile(f'{HAM}/{dosya}'); st = {r['stop_id']: r for r in oku(z, 'stops.txt')}
    ro = {r['route_id']: r for r in oku(z, 'routes.txt')}; tr = {r['trip_id']: r for r in oku(z, 'trips.txt')}
    sq = collections.defaultdict(list)
    for r in oku(z, 'stop_times.txt'): sq[r['trip_id']].append((int(r['stop_sequence']), r['stop_id'], dk(r['departure_time'])))
    g = collections.defaultdict(list)
    for t, v in sq.items(): v.sort(); g[tr[t]['route_id'], tuple(x[1] for x in v)].append((tr[t]['service_id'], [x[2] for x in v]))
    for (r, s), v in g.items():
        off = [round(statistics.median(x[i]-x[0] for _, x in v)) for i in range(len(s))]
        sap = max(abs(x[i]-x[0]-off[i]) for _, x in v for i in range(len(s)))
        kalk = [set(), set(), set()]
        for sv, x in v: kalk[['WEEKDAY', 'SATURDAY', 'SUNDAY'].index(sv)].add(gece(x[0]))
        dur = [durak(onek+c, st[c]['stop_name'].replace(' - ', '-'), st[c]['stop_lat'], st[c]['stop_lon'], onek.lower()) for c in s]
        ad = 'Metro M1' if tur == 'metro' else ro[r]['route_long_name']
        desen.append(dict(h=ad, a=ro[r]['route_long_name'], y=duraklar[dur[-1]][0], t=tur, s=dur, o=off, k=[sorted(x) for x in kalk]))
        print(tur, r, len(s), 'durak', len(v), 'sefer, süre sapması', sap)
gtfs_ray('metro.zip', 'metro', 'M'); gtfs_ray('tram.zip', 'tramvay', 'T')

# --- İZBAN: komşu istasyon saatlerini uç uca ekleyip trenleri kur
ist = sorted(json.load(open(HAM+'/izbanist.json')), key=lambda x: x['IstasyonSirasi']); ad = {x['IstasyonId']: x for x in ist}
def tren(sira):
    P = {}
    for a, b in zip(sira, sira[1:]):
        P[a] = {}
        for x in json.load(open(f'{HAM}/izb/{a}_{b}.json')):
            q, w = gece(dk(x['HareketSaati'])), gece(dk(x['VarisSaati'])); P[a][q] = w
    acik, g = {}, collections.defaultdict(list)       # acik: istasyona varış dk -> tren
    for i, a in enumerate(sira[:-1]):
        yeni = {}
        # Alsancak'ta trenler birkaç dakika bekliyor; Tepeköy'de tren değişiyor
        bekle = 6 if a == 34 else 0
        for q, w in sorted(P[a].items()):
            on = None if a == 45 else next((t for t in range(q, q-bekle-1, -1) if t in acik), None)
            tr = acik.pop(on) if on is not None else [(a, q)]
            tr[-1] = (a, q); tr.append((sira[i+1], w)); yeni[w] = tr
        for tr in acik.values(): g[tuple(x[0] for x in tr)].append([x[1] for x in tr])
        acik = yeni
    for tr in acik.values(): g[tuple(x[0] for x in tr)].append([x[1] for x in tr])
    for s, v in g.items():
        pr = collections.defaultdict(list)
        for x in v: pr[tuple(t-x[0] for t in x)].append(x[0])
        dur = [durak(f'I{c}', ad[c]['IstasyonAdi'], ad[c]['Enlem'], ad[c]['Boylam'], 'i') for c in s]
        for off, kal in pr.items():
            desen.append(dict(h='İZBAN', a='İZBAN', y=duraklar[dur[-1]][0], t='izban', s=dur, o=list(off), k=[sorted(set(kal))]*3))
        print('izban', ad[s[0]]['IstasyonAdi'], '>', ad[s[-1]]['IstasyonAdi'], len(v), 'tren', len(pr), 'profil')
ids = [x['IstasyonId'] for x in ist]; tren(ids); tren(ids[::-1])

# --- Yer adları: mahalle merkezleri (açık durakların ortası)
mah = collections.defaultdict(list)
for d in json.load(open(HAM+'/durak.json'))['Data']:
    try: y, x = float(d['X_Koordinati'].replace(',', '.')), float(d['y_koordinati'].replace(',', '.'))
    except (ValueError, AttributeError, TypeError): continue
    if d.get('AcikKapaliAdi') != 'KAPALI' and d.get('MahalleAdi') and 37.7 < y < 39.5 and 26 < x < 28.6: mah[d['MahalleAdi'].strip(), (d.get('IlceAdi') or '').strip()].append((y, x))
yer = [[m, i, round(statistics.median(p[0] for p in v), 5), round(statistics.median(p[1] for p in v), 5)] for (m, i), v in sorted(mah.items())]
duy = [[r['HAT_NO'], r['BASLIK'].strip(), r['BASLAMA_TARIHI'][:10], r['BITIS_TARIHI'][:10]] for r in csv.DictReader(open(HAM+'/duyuru.csv', encoding='utf-8-sig'), delimiter=';')]
def yaz(f, d):
    s = json.dumps(d, ensure_ascii=False, separators=(',', ':')); open(f'{CIK}/{f}', 'w').write(s); print(f, len(s)//1024, 'KB')
yaz('ag.json', dict(tarih='2026-12-22', duraklar=duraklar, desenler=desen))
yaz('yerler.json', yer); yaz('duyurular.json', duy)
yaz('cizgiler.json', {k: [[round(a, 5), round(b, 5)] for a, b in v] for k, v in cizgi.items()})
