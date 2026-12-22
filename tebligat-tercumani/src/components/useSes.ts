"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { cumlelereAyir } from "@/lib/metin";

/** Tarayıcının sesli okuma özelliği. Cihazda üretilen Türkçe ses varsa o seçilir. */
export function useSes() {
  const [okunan, setOkunan] = useState<string | null>(null);
  const [mesaj, setMesaj] = useState("");
  const tur = useRef(0);

  const durdur = useCallback(() => {
    tur.current++;
    window.speechSynthesis?.cancel();
    setOkunan(null);
  }, []);

  useEffect(() => {
    // Bazı tarayıcılar ses listesini ilk istekten sonra yükler.
    window.speechSynthesis?.getVoices();
    return () => {
      tur.current++;
      window.speechSynthesis?.cancel();
    };
  }, []);

  const oku = useCallback((id: string, metin: string) => {
    const s = window.speechSynthesis;
    if (!s) return setMesaj("Tarayıcınız sesli okumayı desteklemiyor.");
    const turkce = s.getVoices().filter((v) => /^tr\b/i.test(v.lang.replace("_", "-")));
    const ses = turkce.find((v) => v.localService) ?? turkce[0];
    if (!ses) return setMesaj("Cihazınızda Türkçe ses bulunamadı. Cihaz ayarlarından ekleyebilirsiniz.");

    s.cancel();
    const buTur = ++tur.current;
    setOkunan(id);
    setMesaj(ses.localService ? "" : "Not: Tarayıcınız bu sesi internet üzerinden üretiyor.");
    // Uzun metinler bazı tarayıcılarda yarıda kesildiği için cümle cümle okunur.
    const cumleler = cumlelereAyir(metin);
    cumleler.forEach((c, i) => {
      const u = new SpeechSynthesisUtterance(c);
      u.voice = ses;
      u.lang = "tr-TR";
      u.rate = 0.9;
      const bitir = () => tur.current === buTur && setOkunan(null);
      if (i === cumleler.length - 1) u.onend = bitir;
      u.onerror = bitir;
      s.speak(u);
    });
  }, []);

  return { okunan, mesaj, oku, durdur };
}
