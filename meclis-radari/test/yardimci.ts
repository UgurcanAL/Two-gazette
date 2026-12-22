import { dbKur } from "@/lib/db";
import { tohumla } from "@/lib/tohum";

export const bosDb = () => dbKur(":memory:");
export function ornekDb() {
  const d = bosDb();
  tohumla(d);
  return d;
}
