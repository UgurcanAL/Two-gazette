import Link from "next/link";
import { aiAyari } from "@/lib/ai";
import { db } from "@/lib/db";
import { tumKararlar } from "@/lib/depo";
import { tarihYaz } from "@/lib/metin";
import { yoneticiGerekli } from "@/lib/oturum";
import { DURUM_ADI, type Durum } from "@/lib/tipler";
import { cikis } from "./eylemler";

export const dynamic = "force-dynamic";
export const metadata = { title: "Yönetim" };

const SIRA: Durum[] = ["maske_bekliyor", "ozet_bekliyor", "onay_bekliyor", "yayinda", "reddedildi"];

export default async function Sayfa() {
  await yoneticiGerekli();
  const k = tumKararlar(db());
  const ai = aiAyari();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Yönetim</h1>
        <div className="flex gap-3">
          <Link className="dugme" href="/yonetim/yeni">Karar ekle</Link>
          <form action={cikis}><button className="dugme-ikincil">Çıkış yap</button></form>
        </div>
      </div>
      <p className="mt-3 text-soluk">
        {ai ? `Yapay zekâ açık (${ai.model}).` : "Demo modu: API anahtarı veya model adı tanımlı değil. Özetler elle veya hazır örnekle doldurulur."}
      </p>
      {SIRA.map((d) => {
        const grup = k.filter((x) => x.durum === d);
        if (!grup.length) return null;
        return (
          <section key={d} className="mt-8">
            <h2 className="text-xl">{DURUM_ADI[d]} ({grup.length})</h2>
            <ul className="mt-3 divide-y divide-cizgi rounded-lg border border-cizgi bg-kagit">
              {grup.map((x) => (
                <li key={x.id}>
                  <Link href={`/yonetim/${x.id}`} className="grid gap-x-4 px-4 py-3 hover:bg-zemin sm:grid-cols-[6rem_10rem_1fr]">
                    <span className="font-semibold tabular-nums">{x.kararNo}</span>
                    <span className="text-soluk">{tarihYaz(x.tarih)}</span>
                    <span className="text-ana underline underline-offset-3">{x.islenmis?.baslik || "Başlık yok"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
