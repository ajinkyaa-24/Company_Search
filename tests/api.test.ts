import { afterEach, describe, expect, test, vi } from "vitest";
import { GET } from "@/app/api/search/route";
import * as engine from "@/lib/search/search";
import { companies } from "./helpers";

async function call(params: Record<string, string> | string) {
  const url = `http://localhost/api/search?${new URLSearchParams(params)}`;
  const response = await GET(new Request(url));
  return { status: response.status, body: await response.json() };
}

const nothing = { results: [], total: 0 };

afterEach(() => vi.restoreAllMocks());

describe("normal searches", () => {
  test("a match returns every field the page needs", async () => {
    const { status, body } = await call({ q: "U42279DL2015PLC104384" });
    expect(status).toBe(200);
    expect(body).toEqual({
      results: [
        {
          companyNumber: "U42279DL2015PLC104384",
          name: "Udayan Healthcare Limited",
          oldName: null,
          state: "Delhi",
          incorporated: "2015-01-12",
          status: "Active",
          paidUpCapitalInr: 27200000,
          matchedOn: "number",
          sameNameCount: 2,
        },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
      totalWithoutFilters: 1,
      reason: null,
      suggestions: [],
    });
  });

  test("sameNameCount covers all companies, even when a filter is on", async () => {
    const { body } = await call({ q: "Manthan Logistics Private Limited", state: "Karnataka" });
    expect(body.results[0]).toMatchObject({ state: "Karnataka", sameNameCount: 5 });
    expect(body.totalWithoutFilters).toBeGreaterThan(body.total);
  });

  test("20 results per page, and the next page continues the list", async () => {
    const first = await call({ q: "chemicals" });
    const second = await call({ q: "chemicals", page: "2" });
    expect(first.body.results).toHaveLength(20);
    expect(second.body.page).toBe(2);
    const numbers = [...first.body.results, ...second.body.results].map((r) => r.companyNumber);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  test("a page past the end has no results but keeps the real total", async () => {
    const { status, body } = await call({ q: "chemicals", page: "999" });
    expect(status).toBe(200);
    expect(body.results).toEqual([]);
    expect(body.total).toBeGreaterThan(0);
    expect(body.reason).toBeNull();
  });
});

describe("blank and unclear searches", () => {
  test.each(["", "   "])("%j without filters is empty", async (q) => {
    const { status, body } = await call({ q });
    expect(status).toBe(200);
    expect(body).toMatchObject({ ...nothing, reason: "empty" });
  });

  test("blank with a filter lists every company in that filter, A to Z", async () => {
    const expected = companies.filter((c) => c.state === "Kerala" && c.status === "Active");
    const found = [];
    for (let page = 1; page <= Math.ceil(expected.length / 20); page++) {
      const { body } = await call({ state: "Kerala", status: "Active", page: String(page) });
      expect(body).toMatchObject({ total: expected.length, totalWithoutFilters: 600 });
      found.push(...body.results);
    }
    const names = found.map((r) => r.name);
    expect(names).toHaveLength(expected.length);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(found.every((r) => r.state === "Kerala" && r.status === "Active")).toBe(true);
    expect(found.every((r) => r.matchedOn === null)).toBe(true);
  });

  test.each(["a", "!!!", "🙂", "7", "384"])("%s is too short", async (q) => {
    const { status, body } = await call({ q });
    expect(status).toBe(200);
    expect(body).toMatchObject({ ...nothing, reason: "too_short" });
  });

  test.each(["private limited", "india", "(P) Ltd", "the company", "M/s", "and co ltd"])("%s is too generic", async (q) => {
    const { status, body } = await call({ q });
    expect(status).toBe(200);
    expect(body).toMatchObject({ ...nothing, reason: "too_generic" });
  });
});

describe("bad input", () => {
  test("over 100 characters is refused, exactly 100 is not", async () => {
    const long = await call({ q: "x".repeat(101) });
    expect(long.status).toBe(400);
    expect(long.body.error).toMatch(/too long.*100/);
    expect((await call({ q: "x".repeat(100) })).status).toBe(200);
    expect((await call({ q: "  " + "x".repeat(100) + "  " })).status).toBe(200);
  });

  test.each([
    [{ q: "foods", state: "Atlantis" }, /state/i],
    [{ q: "foods", status: "Sleeping" }, /status/i],
    [{ q: "foods", page: "0" }, /page/i],
    [{ q: "foods", page: "-1" }, /page/i],
    [{ q: "foods", page: "1.5" }, /page/i],
    [{ q: "foods", page: "abc" }, /page/i],
    [{ q: "foods", page: "9".repeat(30) }, /page/i],
    ["q=foods&state=Delhi&state=Kerala", /state/i],
  ])("%j is refused and the problem is named", async (params, message) => {
    const { status, body } = await call(params as Record<string, string>);
    expect(status).toBe(400);
    expect(body.error).toMatch(message);
    expect(body.results).toBeUndefined();
  });

  test("blank state, status and page mean all, all and 1", async () => {
    const blank = await call({ q: "foods", state: "", status: "", page: "" });
    expect(blank).toEqual(await call({ q: "foods" }));
  });
});

describe("no results", () => {
  test.each(["tata motors", "tata steel", "mahindra logistics", "asdfgh", "उदयन", "999999"])(
    "%s: no match and nothing reasonable to suggest",
    async (q) => {
      const { status, body } = await call({ q });
      expect(status).toBe(200);
      expect(body).toMatchObject({ ...nothing, reason: "no_match", suggestions: [] });
    },
  );

  test.each([
    ["quillon steels group", /^Quillon Steels/],
    ["zefirus logistic", /^Zephyrus Logistics/],
    ["group steels quillon", /^Quillon Steels/], // any word order
  ])("%s: no match, but the right name is suggested first", async (q, expected) => {
    const { body } = await call({ q });
    expect(body).toMatchObject({ ...nothing, reason: "no_match" });
    expect(body.suggestions[0]).toMatch(expected);
  });

  test("at most 3 suggestions, all different and all searchable", async () => {
    const { body } = await call({ q: "manthan motors" });
    expect(body.suggestions).toHaveLength(3);
    expect(new Set(body.suggestions).size).toBe(3);
    expect(body.suggestions.every((name: string) => name.startsWith("Manthan"))).toBe(true);
    for (const name of body.suggestions) {
      expect((await call({ q: name })).body.results[0].name).toBe(name);
    }
  });

  test("matches hidden by filters are counted", async () => {
    const open = await call({ q: "Udayan Healthcare Limited" });
    const state = ["Kerala", "Gujarat", "West Bengal", "Telangana", "Karnataka"].find(
      (name) => !open.body.results.some((r: { state: string }) => r.state === name),
    );
    expect(state).toBeDefined();
    const { status, body } = await call({ q: "Udayan Healthcare Limited", state: state! });
    expect(status).toBe(200);
    expect(body).toMatchObject({
      ...nothing,
      reason: "filtered_out",
      totalWithoutFilters: open.body.total,
      suggestions: [],
    });
  });
});

test("an unexpected failure gives a plain message without details", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(engine, "searchCompanies").mockImplementation(() => {
    throw new Error("secret detail");
  });
  const { status, body } = await call({ q: "foods" });
  expect(status).toBe(500);
  expect(body).toEqual({ error: "Something went wrong. Please try again." });
});
