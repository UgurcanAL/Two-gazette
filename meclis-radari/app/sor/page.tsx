import { aiAyari } from "@/lib/ai";
import { SorFormu } from "./form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kararlara sor" };

export default function Sayfa() {
  return (
    <>
      <h1 className="text-3xl sm:text-4xl">Kararlara sor</h1>
      <p className="mt-2 max-w-[62ch] text-soluk">
        Yanıt yalnızca burada yayımlanan kararlardan gelir ve karar numarasını gösterir. Kararlarda yoksa bunu açıkça söyler.
        {!aiAyari() && " Şu an demo modu açık: yapay zekâ yerine anahtar kelime araması kullanılıyor."}
      </p>
      <SorFormu />
    </>
  );
}
