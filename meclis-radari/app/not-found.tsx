import Link from "next/link";
export default function Yok() {
  return (
    <>
      <h1 className="text-3xl">Bu sayfa yok</h1>
      <p className="mt-3">Karar yayından kaldırılmış veya bağlantı hatalı olabilir.</p>
      <Link className="baglanti mt-4 inline-block" href="/">Tüm kararlara dön</Link>
    </>
  );
}
