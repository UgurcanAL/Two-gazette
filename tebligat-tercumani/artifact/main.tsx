import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "@/app/globals.css";
import { Kabuk } from "@/components/Kabuk";
import { Uygulama } from "@/components/Uygulama";
import { claudeyaSor, type Sample } from "./claudeyaSor";

declare global {
  interface Window {
    claude?: { use(ad: "sample"): Promise<Sample | null> };
  }
}

const sample = Promise.resolve(window.claude?.use("sample") ?? null).catch(() => null);
const cozumle = claudeyaSor(sample);

function Sayfa() {
  // Yetki yoksa sayfa yalnızca hazır örneklerle, Demo olarak çalışır.
  const [demo, setDemo] = useState(false);
  useEffect(() => void sample.then((s) => setDemo(!s)), []);
  return (
    <Kabuk demo={demo}>
      <Uygulama mod={demo ? "demo" : "artifact"} cozumle={cozumle} />
    </Kabuk>
  );
}

createRoot(document.getElementById("kok")!).render(<Sayfa />);
