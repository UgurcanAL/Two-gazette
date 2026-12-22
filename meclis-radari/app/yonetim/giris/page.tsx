import { redirect } from "next/navigation";
import { yoneticiMi, yonetimAcik } from "@/lib/oturum";
import { GirisFormu } from "../formlar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Yönetim girişi" };

export default async function Sayfa() {
  if (await yoneticiMi()) redirect("/yonetim");
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-3xl">Yönetim girişi</h1>
      {yonetimAcik() ? (
        <GirisFormu />
      ) : (
        <p className="kutu mt-6">Yönetim ekranı kapalı. Açmak için <code>.env</code> dosyasında <code>ADMIN_PASSWORD</code> tanımlayıp uygulamayı yeniden başlatın.</p>
      )}
    </div>
  );
}
