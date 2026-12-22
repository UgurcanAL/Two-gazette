import { yoneticiGerekli } from "@/lib/oturum";
import { YeniFormu } from "../formlar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Karar ekle" };

export default async function Sayfa() {
  await yoneticiGerekli();
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl">Karar ekle</h1>
      <p className="mt-2 text-soluk">Bu adımda metin yapay zekâya gitmez. Sonraki adımda kişisel verileri kontrol edeceksiniz.</p>
      <YeniFormu />
    </div>
  );
}
