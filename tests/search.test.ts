import { describe, expect, test } from "vitest";
import { countMistakes } from "@/lib/search/score";
import { PAGE_SIZE } from "@/lib/search/search";
import { allResults, companies, names, search } from "./helpers";

describe("searches from the plan", () => {
  test.each([
    ["vasundhara chemicals", "Vasundhra Chemicals"],
    ["sahyadri foods", "Sahyadriya Foods"],
    ["blue peak software", "Bluepeak Software"],
    ["softwre lotusfeild", "Lotusfield Software"],
  ])("%s finds %s first", (query, expected) => {
    const results = allResults(query);
    const isExpected = results.map(({ company }) => company.name.startsWith(expected));
    const count = companies.filter(({ name }) => name.startsWith(expected)).length;

    expect(count).toBeGreaterThan(0);
    expect(isExpected.slice(0, count)).toEqual(Array(count).fill(true));
  });

  test("the 5 companies sharing an exact name come first", () => {
    const name = "Manthan Logistics Private Limited";
    expect(names(name).slice(0, 5)).toEqual(Array(5).fill(name));
    expect(names(name)[5]).not.toBe(name);
  });

  test("an exact name with a state lists exactly 2 with that name first", () => {
    const name = "Yashodeep Agro Private Limited";
    const { results } = search(name, { state: "Delhi" });
    expect(results.slice(0, 2).map((r) => r.company.name)).toEqual([name, name]);
    expect(results.filter((r) => r.company.name === name)).toHaveLength(2);
    expect(results.every((r) => r.company.state === "Delhi")).toBe(true);
  });

  test("current names come before a company that used to have the name", () => {
    const top = search("Udayan Healthcare Limited").results.slice(0, 3);
    expect(top.map((r) => [r.company.name, r.matchedOn])).toEqual([
      ["Udayan Healthcare Limited", "name"],
      ["Udayan Healthcare Limited", "name"],
      ["Vasundhra Packaging Limited", "old_name"],
    ]);
  });

  test("an old name finds both companies that used to have it", () => {
    const oldName = "Lotusfield Healthcare Pvt Ltd";
    const found = allResults(oldName).filter((r) => r.company.oldName === oldName);
    expect(found).toHaveLength(2);
    expect(found.every((r) => r.matchedOn === "old_name")).toBe(true);
  });

  test.each(["U42279DL2015PLC104384", "u42279dl2015plc104384", "104384"])(
    "number %s finds one company",
    (query) => {
      const { results, total } = search(query);
      expect(total).toBe(1);
      expect(results[0].matchedOn).toBe("number");
      expect(results[0].company).toMatchObject({
        name: "Udayan Healthcare Limited",
        state: "Delhi",
        companyNumber: "U42279DL2015PLC104384",
      });
    },
  );

  test.each(["tata motors", "asdfgh", "!!!"])("%s finds nothing", (query) => {
    expect(search(query).total).toBe(0);
  });
});

describe("name search rules", () => {
  test.each([
    ["kitten", "kitten", 0],
    ["feild", "field", 1], // swapped
    ["softwre", "software", 1], // missing
    ["sofftware", "software", 1], // extra
    ["xgro", "agro", 1], // changed
  ])("%s and %s differ by %i", (a, b, expected) => {
    expect(countMistakes(a, b)).toBe(expected);
  });

  test("allowed mistakes grow with the length of the typed word", () => {
    expect(search("fod").total).toBe(0); // 3 letters: none
    expect(search("fodos").total).toBeGreaterThan(0); // 5 letters: 1
    expect(search("fedos").total).toBe(0); // 5 letters: 2 is too many
    expect(search("mantahm").total).toBeGreaterThan(0); // 7 letters: 2
    expect(search("mxxtaan").total).toBe(0); // 7 letters: 3 is too many
    expect(search("vxsxnxxra").total).toBe(0); // 9 letters: 4 is too many
    expect(search("vxsxndhrxa").total).toBeGreaterThan(0); // 10 letters: 3
  });

  test("every meaningful word must match", () => {
    expect(search("manthan").total).toBeGreaterThan(0);
    expect(search("manthan motors").total).toBe(0);
    expect(search("my foods").total).toBe(0);
    expect(search("udayan fats").total).toBe(0);
  });

  test("word order, case, punctuation and extra spaces do not matter", () => {
    const expected = names("manthan logistics");
    expect(expected.length).toBeGreaterThan(0);
    for (const query of ["logistics manthan", "MANTHAN, Logistics.", "  manthan   logistics "]) {
      expect(names(query)).toEqual(expected);
    }
  });

  test("spaces in the wrong place, or missing, still work", () => {
    for (const query of [
      "bluepeaksoftware",
      "bluepeeksoftware",
      "blue peek software",
      "software blue peak",
      "blue peak soft ware",
    ]) {
      expect(names(query)[0], query).toMatch(/^Bluepeak Software/);
    }
  });

  test("short, misspelt or half-typed legal words still match the full name", () => {
    const expected = names("Manthan Logistics Private Limited");
    for (const ending of ["Pvt Ltd", "Pvt. Ltd.", "Privte Limted", "priv lim"]) {
      expect(names(`Manthan Logistics ${ending}`), ending).toEqual(expected);
    }
  });

  test("(P) Ltd and P Ltd mean Private Limited", () => {
    const expected = names("Manthan Logistics Private Limited");
    for (const ending of ["(P) Ltd", "(p) limited", "( P ) Ltd.", "P Ltd", "P. Ltd."]) {
      expect(names(`Manthan Logistics ${ending}`), ending).toEqual(expected);
    }
    expect(names("Indrayani Packaging India (P) Ltd")[0]).toBe(
      "Indrayani Packaging India Private Limited",
    );
  });

  test("Pvt Ltd typed without a space still means Private Limited", () => {
    const expected = names("Manthan Logistics Private Limited");
    for (const ending of ["PvtLtd", "pvtltd.", "PrivateLimited"]) {
      expect(names(`Manthan Logistics ${ending}`), ending).toEqual(expected);
    }
  });

  test("an apostrophe does not split a word in two", () => {
    for (const query of ["manthan's logistics", "manthan’s logistics"]) {
      expect(names(query)[0], query).toMatch(/^Manthan Logistics/);
    }
  });

  test("common extra words are ignored", () => {
    const name = "Manthan Logistics Private Limited";
    for (const query of [`M/s ${name}`, `M/S. ${name}`, `The ${name}`, `${name} Company`]) {
      expect(names(query), query).toEqual(names(name));
    }
    for (const query of [
      "manthan and logistics",
      "the manthan logistics",
      "manthan logistics co.",
      "manthan logistics & company",
    ]) {
      expect(names(query), query).toEqual(names("manthan logistics"));
    }
  });

  test("no company name in the file contains an ignored word", () => {
    for (const { name, oldName } of companies) {
      expect(`${name} ${oldName}`).not.toMatch(/\b(m\/s|the|and|co|company)\b/i);
    }
  });

  test("a lone p is still the start of a name word", () => {
    const found = allResults("udayan p");
    expect(found.length).toBeGreaterThan(0);
    for (const { company, matchedOn } of found) {
      const matched = matchedOn === "name" ? company.name : company.oldName;
      expect(matched).toMatch(/^Udayan P/);
    }
  });

  test("a half-typed name is not mistaken for the legal word India", () => {
    expect(names("indra")[0]).toMatch(/^Indrayani/);
  });

  test.each(["", "   ", "private limited", "India Pvt Ltd"])(
    "%j has no meaningful word, so finds nothing",
    (query) => expect(search(query).total).toBe(0),
  );
});

describe("number search rules", () => {
  const number = "U42279DL2015PLC104384";

  test("spaces and hyphens are ignored", () => {
    expect(search("U42279-DL-2015 PLC 104384").results[0].company.companyNumber).toBe(number);
  });

  test("1 or 2 wrong characters are allowed, 3 are not", () => {
    for (const typo of ["U42279DL2015PLC104385", "U42270DL2015PLC104385"]) {
      expect(search(typo).results.map((r) => r.company.companyNumber)).toEqual([number]);
    }
    expect(search("U42270DL2016PLC104385").total).toBe(0);
  });

  test("part of a number needs 4 characters", () => {
    expect(search("384").total).toBe(0);
    expect(search("4384").total).toBeGreaterThan(0);
  });

  test("matches at the end of the number come first", () => {
    // "1002" is the end of some numbers and the middle of others.
    const atEnd = allResults("1002").map((r) => r.company.companyNumber.endsWith("1002"));
    expect(atEnd).toEqual([...atEnd].sort((a, b) => Number(b) - Number(a)));
  });
});

describe("order, filters and pages", () => {
  test("equal matches: Active first, then newest", () => {
    const results = search("Manthan Logistics Private Limited").results.slice(0, 5);
    const keys = results.map(
      ({ company }) => (company.status === "Active" ? "1" : "0") + company.incorporated,
    );
    expect(keys).toEqual([...keys].sort().reverse());
  });

  test("(India) and India both match, with the one typed first", () => {
    const withBrackets = "Indrayani Packaging (India) Private Limited";
    const without = "Indrayani Packaging India Private Limited";
    expect(names(withBrackets)[0]).toBe(withBrackets);
    expect(names(withBrackets)).toContain(without);
    expect(names(without)[0]).toBe(without);
    expect(names(without)).toContain(withBrackets);
  });

  test("filters keep only the chosen state and status", () => {
    const expected = companies.filter(
      (c) => c.name.startsWith("Manthan") && c.state === "Delhi" && c.status === "Active",
    ).length;
    const { results } = search("manthan", { state: "Delhi", status: "Active" });
    expect(expected).toBeGreaterThan(0);
    expect(results.filter((r) => r.matchedOn === "name")).toHaveLength(expected);
    expect(
      results.every((r) => r.company.state === "Delhi" && r.company.status === "Active"),
    ).toBe(true);
  });

  test("pages show every match once", () => {
    const { total, results } = search("chemicals");
    expect(results).toHaveLength(PAGE_SIZE);
    const numbers = allResults("chemicals").map((r) => r.company.companyNumber);
    expect(numbers).toHaveLength(total);
    expect(new Set(numbers).size).toBe(total);
    expect(search("chemicals", { page: 999 }).results).toEqual([]);
  });
});
