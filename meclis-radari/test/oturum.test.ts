import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { jetonGecerli, jetonUret, parolaDogru } from "@/lib/oturum";
import { sinirAsildi } from "@/lib/sinir";

beforeEach(() => void vi.stubEnv("ADMIN_PASSWORD", "dogru-parola"));
afterEach(() => vi.unstubAllEnvs());

it("parola tanımlı değilse yönetim kapalıdır", () => {
  const jeton = jetonUret();
  vi.stubEnv("ADMIN_PASSWORD", "");
  expect(parolaDogru("")).toBe(false);
  expect(jetonGecerli(jeton)).toBe(false);
});
it("oturum jetonu değiştirilemez, süresi dolar, parola değişince düşer", () => {
  expect(parolaDogru("dogru-parola")).toBe(true);
  expect(parolaDogru("yanlis")).toBe(false);
  const j = jetonUret();
  expect(jetonGecerli(j)).toBe(true);
  expect(jetonGecerli(`9${j}`)).toBe(false);
  expect(jetonGecerli("sahte")).toBe(false);
  expect(jetonGecerli(j, Date.now() + 9 * 3600_000)).toBe(false);
  vi.stubEnv("ADMIN_PASSWORD", "yeni-parola");
  expect(jetonGecerli(j)).toBe(false);
});
it("hız sınırı pencere dolunca açılır", () => {
  expect([1, 2, 3].map(() => sinirAsildi("t", "a", 2, 1000, 0))).toEqual([false, false, true]);
  expect(sinirAsildi("t", "a", 2, 1000, 1001)).toBe(false);
});
