import Link from "next/link";
import type { ReactNode } from "react";
import { BELIRTILMEMIS, KONU_ADI, type Islenmis, type YayindakiKarar } from "@/lib/tipler";
import { tarihYaz } from "@/lib/metin";

/** Kararın farklı dayanaklarını sırayla numaralar; özet ile metin aynı numarayı kullanır. */
export function dayanakNumaralari(v: Islenmis): Map<string, number> {
  const tum = [...v.ozet, ...v.etki, ...v.mahalleler, v.butce, v.oylama].flatMap((x) => (x ? [x.dayanak] : []));
  return new Map([...new Set(tum)].map((d, i) => [d, i + 1]));
}

/** Orijinal metin; dayanak cümleler işaretlidir. */
export function OrijinalMetin({ metin, no, onek }: { metin: string; no: Map<string, number>; onek: string }) {
  const araliklar: { bas: number; son: number; nolar: number[] }[] = [];
  const ham = [...no]
    .map(([d, n]) => ({ bas: metin.indexOf(d), son: metin.indexOf(d) + d.length, n }))
    .filter((a) => a.bas >= 0)
    .sort((a, b) => a.bas - b.bas);
  for (const { bas, son, n } of ham) {
    const onceki = araliklar.at(-1);
    if (onceki && bas < onceki.son) {
      onceki.son = Math.max(onceki.son, son);
      onceki.nolar.push(n);
    } else araliklar.push({ bas, son, nolar: [n] });
  }
  const parca: ReactNode[] = [];
  let i = 0;
  for (const a of araliklar) {
    parca.push(metin.slice(i, a.bas));
    parca.push(
      <mark key={a.bas} className="isaret" id={`${onek}-${a.nolar[0]}`}>
        {a.nolar.slice(1).map((n) => (
          <span key={n} id={`${onek}-${n}`} />
        ))}
        {metin.slice(a.bas, a.son)}
        <sup className="ml-0.5 font-sans text-xs font-bold">{a.nolar.join(",")}</sup>
      </mark>,
    );
    i = a.son;
  }
  parca.push(metin.slice(i));
  return <div className="font-belge leading-[1.75] whitespace-pre-line">{parca}</div>;
}

export function Dayanak({ metin, no, onek }: { metin: string; no: number; onek: string }) {
  return (
    <p className="mt-1 border-l-4 border-isaret pl-3 font-belge text-[0.95rem] leading-normal text-soluk">
      <a className="baglanti mr-1 font-sans text-sm" href={`#${onek}-${no}`}>
        Dayanak {no}:
      </a>
      “{metin}”
    </p>
  );
}

export function Bilgiler({ v }: { v: Islenmis }) {
  const satirlar = [
    ["Mahalleler", v.mahalleler.map((m) => m.ad).join(", ")],
    ["Bütçe", v.butce?.tutar],
    ["Oylama", v.oylama?.sonuc],
  ] as const;
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
      {satirlar.map(([ad, deger]) => (
        <div key={ad}>
          <dt className="text-sm text-soluk">{ad}</dt>
          <dd className={deger ? "font-semibold" : "text-soluk italic"}>{deger || BELIRTILMEMIS}</dd>
        </div>
      ))}
    </dl>
  );
}

export function KararUst({ k }: { k: YayindakiKarar }) {
  return (
    <p className="flex flex-wrap gap-x-4 text-sm text-soluk">
      <time dateTime={k.tarih}>{tarihYaz(k.tarih)}</time>
      <span>Karar no {k.kararNo}</span>
      <Link className="baglanti" href={`/?konu=${k.islenmis.konu}`}>
        {KONU_ADI[k.islenmis.konu]}
      </Link>
    </p>
  );
}

export function KararKarti({ k }: { k: YayindakiKarar }) {
  const no = dayanakNumaralari(k.islenmis);
  const onek = `k${k.id}`;
  return (
    <article className="kutu">
      <KararUst k={k} />
      <h2 className="mt-1 text-xl sm:text-2xl">
        <Link className="hover:underline" href={`/karar/${k.id}`}>
          {k.islenmis.baslik}
        </Link>
      </h2>
      <p className="mt-3 max-w-[68ch]">{k.islenmis.ozet.map((o) => o.cumle).join(" ")}</p>
      <div className="mt-4 border-t border-cizgi pt-4">
        <Bilgiler v={k.islenmis} />
      </div>
      <details className="mt-4">
        <summary className="baglanti py-2">Dayanaklar ve orijinal metin</summary>
        <div className="mt-3 grid gap-6 lg:grid-cols-2">
          <ol className="space-y-4">
            {k.islenmis.ozet.map((o, i) => (
              <li key={i}>
                {o.cumle}
                <Dayanak metin={o.dayanak} no={no.get(o.dayanak)!} onek={onek} />
              </li>
            ))}
          </ol>
          <OrijinalMetin metin={k.metin} no={no} onek={onek} />
        </div>
      </details>
      <Link className="baglanti mt-1 inline-block py-2" href={`/karar/${k.id}`}>
        Beni nasıl etkiler?
      </Link>
    </article>
  );
}
