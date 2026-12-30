import { expect, test } from "vitest";
import { QUICK_LINKS } from "@/lib/site";
import { validateParams } from "@/lib/search/validate";
import { searchCompanies } from "@/lib/search/search";

test.each(QUICK_LINKS)("footer link $label opens a list of companies", ({ href }) => {
  const checked = validateParams(new URL(href, "http://localhost").searchParams);
  if ("error" in checked) throw new Error(checked.error);
  expect(searchCompanies(checked.input).total).toBeGreaterThan(0);
});
