import { getCompanies, type Company } from "@/lib/companies";
import { cleanName, type CleanName } from "./clean";
import { scoreName } from "./score";

export const PAGE_SIZE = 20;

export type SearchInput = {
  query: string;
  state?: string;
  status?: string;
  page?: number; // starts at 1
};

export type MatchedOn = "name" | "old_name" | "number";

export type SearchResult = { company: Company; matchedOn: MatchedOn };

export type SearchOutput = {
  results: SearchResult[];
  total: number;
  page: number;
  pageSize: number;
};

// Groups in the order they are shown. A lower number comes first.
const EXACT_NUMBER = 1;
const EXACT_NAME = 2;
const EXACT_OLD_NAME = 3;
const PARTIAL = 4;

type Match = SearchResult & {
  group: number;
  score: number;
  sameText: boolean; // typed exactly as written, including brackets
  legalWords: number; // how many legal words the user typed are in the name
};

type SearchableCompany = {
  company: Company;
  name: CleanName;
  oldName: CleanName | null;
};

let searchable: SearchableCompany[] | null = null;

// Cleans all the names on the first search, then reuses them.
function getSearchable(): SearchableCompany[] {
  searchable ??= getCompanies().map((company) => ({
    company,
    name: cleanName(company.name),
    oldName: company.oldName ? cleanName(company.oldName) : null,
  }));
  return searchable;
}

export function searchCompanies(input: SearchInput): SearchOutput {
  const page = input.page ?? 1;
  const matches = findMatches(input.query)
    .filter(({ company }) => !input.state || company.state === input.state)
    .filter(({ company }) => !input.status || company.status === input.status)
    .sort(compareMatches);

  const start = (page - 1) * PAGE_SIZE;
  return {
    results: matches
      .slice(start, start + PAGE_SIZE)
      .map(({ company, matchedOn }) => ({ company, matchedOn })),
    total: matches.length,
    page,
    pageSize: PAGE_SIZE,
  };
}

function findMatches(query: string): Match[] {
  // No company name contains a digit, so a digit means a company number.
  if (/\d/.test(query)) {
    const typed = query.toUpperCase().replace(/[^A-Z0-9]/g, "");
    return getCompanies().flatMap((company) => matchNumber(typed, company) ?? []);
  }

  const typed = cleanName(query);
  if (typed.meaningful.length === 0) return [];
  return getSearchable().flatMap((entry) => matchNames(typed, entry) ?? []);
}

function matchNumber(typed: string, company: Company): Match | null {
  const number = company.companyNumber;
  const match = (group: number, score: number): Match => ({
    company,
    matchedOn: "number",
    group,
    score,
    sameText: false,
    legalWords: 0,
  });

  if (typed === number) return match(EXACT_NUMBER, 100);
  if (typed.length >= 4 && number.endsWith(typed)) return match(PARTIAL, 100);
  if (typed.length >= 4 && number.includes(typed)) return match(PARTIAL, 90);

  if (typed.length === number.length) {
    const wrong = [...typed].filter((char, i) => char !== number[i]).length;
    if (wrong <= 2) return match(PARTIAL, 90 - wrong * 10);
  }
  return null;
}

// Tries the current and the old name, and keeps the better match.
function matchNames(typed: CleanName, entry: SearchableCompany): Match | null {
  const current = matchName(typed, entry.company, entry.name, "name");
  const old = entry.oldName
    ? matchName(typed, entry.company, entry.oldName, "old_name")
    : null;

  if (!current || !old) return current ?? old;
  return compareMatches(current, old) <= 0 ? current : old;
}

function matchName(
  typed: CleanName,
  company: Company,
  name: CleanName,
  matchedOn: "name" | "old_name",
): Match | null {
  const score = scoreName(typed.meaningful, name.meaningful);
  if (score === 0) return null;

  const exactGroup = matchedOn === "name" ? EXACT_NAME : EXACT_OLD_NAME;
  return {
    company,
    matchedOn,
    group: typed.full === name.full ? exactGroup : PARTIAL,
    score,
    sameText: typed.original === name.original,
    legalWords: typed.legal.filter((word) => name.legal.includes(word)).length,
  };
}

// Decides the order of results. Each line only matters if the ones above tie.
function compareMatches(a: Match, b: Match): number {
  return (
    a.group - b.group ||
    b.score - a.score ||
    Number(b.sameText) - Number(a.sameText) ||
    Number(a.matchedOn === "old_name") - Number(b.matchedOn === "old_name") ||
    b.legalWords - a.legalWords ||
    Number(b.company.status === "Active") - Number(a.company.status === "Active") ||
    b.company.incorporated.localeCompare(a.company.incorporated) || // newest first
    a.company.companyNumber.localeCompare(b.company.companyNumber)
  );
}
