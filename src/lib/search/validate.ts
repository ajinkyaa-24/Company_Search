import { getStates, getStatuses } from "@/lib/companies";
import type { SearchInput } from "./search";

export const MAX_QUERY_LENGTH = 100;

type Validated = { input: SearchInput } | { error: string };

// Checks what arrived in the address (?q=&state=&status=&page=). Returns either
// input that is safe to search with, or a message saying what is wrong.
export function validateParams(params: URLSearchParams): Validated {
  for (const name of ["q", "state", "status", "page"]) {
    if (params.getAll(name).length > 1) {
      return { error: `Please give only one value for "${name}".` };
    }
  }

  const get = (name: string) => (params.get(name) ?? "").trim();
  const query = get("q");
  const state = get("state");
  const status = get("status");
  const page = get("page") || "1";

  if ([...query].length > MAX_QUERY_LENGTH) {
    return {
      error: `Your search is too long. Please use ${MAX_QUERY_LENGTH} characters or fewer.`,
    };
  }
  if (state && !getStates().includes(state)) {
    return { error: `Unknown state. Choose one of: ${getStates().join(", ")}.` };
  }
  if (status && !getStatuses().includes(status)) {
    return { error: `Unknown status. Choose one of: ${getStatuses().join(", ")}.` };
  }
  // Digits only, so "abc", "-1" and "1.5" are refused.
  if (!/^\d+$/.test(page) || Number(page) < 1 || !Number.isSafeInteger(Number(page))) {
    return { error: "The page must be a whole number, starting at 1." };
  }

  return { input: { query, state, status, page: Number(page) } };
}
