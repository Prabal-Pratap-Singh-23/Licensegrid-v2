import { money, setFx } from "../utils/helpers";

test("money follows the selected currency and falls back to USD", () => {
  setFx("EUR", 0.5);
  expect(money(100)).toBe("€50");
  setFx("EUR", undefined);
  expect(money(100)).toBe("$100");
});
