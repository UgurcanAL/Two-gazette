import { Kabuk } from "@/components/Kabuk";
import { Uygulama } from "@/components/Uygulama";
import { demoModuMu } from "@/lib/claude";

// Demo/canlı ayrımı derleme anında değil, sunucu çalışırken .env'den okunur.
export const dynamic = "force-dynamic";

export default function Sayfa() {
  const demo = demoModuMu();
  return (
    <Kabuk demo={demo}>
      <Uygulama mod={demo ? "demo" : "canli"} />
    </Kabuk>
  );
}
