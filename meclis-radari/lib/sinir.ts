/** Bellek içi basit hız sınırı. Tek süreçli prototip için yeterli; yeniden başlatınca sıfırlanır. */
const sayac = new Map<string, number[]>();

export function sinirAsildi(ad: string, kim: string, enCok: number, pencereMs: number, simdi = Date.now()): boolean {
  const anahtar = `${ad}:${kim}`;
  const son = (sayac.get(anahtar) ?? []).filter((t) => t > simdi - pencereMs);
  if (son.length >= enCok) return true;
  if (sayac.size > 5000) sayac.clear();
  sayac.set(anahtar, [...son, simdi]);
  return false;
}
