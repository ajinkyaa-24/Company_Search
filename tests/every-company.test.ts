import { describe, expect, test } from "vitest";
import { cleanName } from "@/lib/search/clean";
import { allResults, companies, names, search } from "./helpers";

describe("every company can be found", () => {
  test("by its number, first", () => {
    for (const { companyNumber } of companies) {
      expect(search(companyNumber).results[0].company.companyNumber).toBe(companyNumber);
    }
  });

  test("by its current name, first", () => {
    for (const { name } of companies) {
      expect(names(name)[0]).toBe(name);
    }
  });

  test("by its old name", () => {
    for (const { companyNumber, oldName } of companies) {
      if (!oldName) continue;
      const found = allResults(oldName).map((r) => r.company.companyNumber);
      expect(found).toContain(companyNumber);
    }
  });

  test("with one letter missing, or two swapped, anywhere in a name word", () => {
    const words = new Set(companies.flatMap(({ name }) => cleanName(name).meaningful));
    for (const word of words) {
      for (let i = 0; i < word.length - 1; i++) {
        const missing = word.slice(0, i) + word.slice(i + 1);
        const swapped = word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2);
        // Under 4 letters no mistakes are allowed, so "agro" minus one is skipped.
        for (const typo of missing.length < 4 ? [swapped] : [missing, swapped]) {
          const top = search(typo).results[0];
          expect(top && cleanName(top.company.name).meaningful, typo).toContain(word);
        }
      }
    }
  });
});
