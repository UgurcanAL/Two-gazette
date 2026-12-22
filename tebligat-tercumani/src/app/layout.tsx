import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tebligat Tercümanı",
  description:
    "Resmî yazıları sade Türkçeyle açıklayan üniversite dersi projesi. Resmî hizmet değildir.",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#571a55" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
