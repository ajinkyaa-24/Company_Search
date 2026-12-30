import { expect, test } from "vitest";
import { getOverview, getStates, getStatuses } from "@/lib/companies";
import { search } from "./helpers";

const { states, statuses } = getOverview();

test("the overview counts every company once by state and once by status", () => {
  for (const counts of [states, statuses]) {
    expect(counts.reduce((sum, { count }) => sum + count, 0)).toBe(600);
  }
  expect(states.map(({ name }) => name).sort()).toEqual(getStates());
  expect(statuses.map(({ name }) => name).sort()).toEqual(getStatuses());
});

test("the largest group comes first", () => {
  for (const counts of [states, statuses]) {
    const numbers = counts.map(({ count }) => count);
    expect(numbers).toEqual([...numbers].sort((a, b) => b - a));
  }
});

test("each count is what the user finds after clicking it", () => {
  for (const { name, count } of states) expect(search("", { state: name }).total).toBe(count);
  for (const { name, count } of statuses) expect(search("", { status: name }).total).toBe(count);
});
