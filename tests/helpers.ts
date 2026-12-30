import { getCompanies } from "@/lib/companies";
import { PAGE_SIZE, searchCompanies, type SearchInput } from "@/lib/search/search";

export const companies = getCompanies();

export const search = (query: string, options: Partial<SearchInput> = {}) =>
  searchCompanies({ query, ...options });

export const names = (query: string, options: Partial<SearchInput> = {}) =>
  search(query, options).results.map((result) => result.company.name);

// Goes through every page, so we can check the complete list.
export function allResults(query: string) {
  const pages = Math.ceil(search(query).total / PAGE_SIZE);
  return Array.from({ length: pages }, (_, i) => search(query, { page: i + 1 }).results).flat();
}
