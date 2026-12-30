import { expect, test } from "vitest";
import { formatCapital, formatDate } from "@/lib/format";
import { companies } from "./helpers";

test.each([
  ["2015-01-12", "12 Jan 2015"],
  ["1985-12-05", "5 Dec 1985"],
])("date %s is shown as %s", (date, expected) => {
  expect(formatDate(date)).toBe(expected);
});

test.each([
  [27200000, "Rs 2.72 crore"],
  [10000000, "Rs 1 crore"],
  [32500000, "Rs 3.25 crore"],
  [9900000, "Rs 99 lakh"],
  [200000, "Rs 2 lakh"],
  [50000, "Rs 50,000"],
])("capital %i is shown as %s", (rupees, expected) => {
  expect(formatCapital(rupees)).toBe(expected);
});

test("every company in the file has a readable date and capital", () => {
  for (const company of companies) {
    expect(formatDate(company.incorporated)).toMatch(/^\d{1,2} [A-Z][a-z]{2} \d{4}$/);
    expect(formatCapital(company.paidUpCapitalInr)).toMatch(/^Rs [\d.]+ (lakh|crore)$/);
  }
});
