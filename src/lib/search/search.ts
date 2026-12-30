import { getCompanies, type Company } from "@/lib/companies";
import { cleanName, type CleanName } from "./clean";
import { scoreName } from "./score";
import { suggestNames } from "./suggest";

export const PAGE_SIZE = 20;
const MIN_NUMBER_LENGTH = 4;

export type SearchInput = {
  query: string;
  state?: string;
  status?: string;
  page?: number; // starts at 1
};

export type MatchedOn = "name" | "old_name" | "number";

// Why there are no results. The page uses this to choose its message.
export type Reason =
  | "empty" // nothing typed and no filter chosen
  | "too_short" // one character, symbols only, or under 4 characters of a number
  | "too_generic" // only words like "private limited" or "the company"
  | "no_match"
  | "filtered_out"; // there are matches, but the filters hide them

export type SearchResult = {
  company: Company;
  matchedOn: MatchedOn | null; // null when only filters were used
  sameNameCount: number; // companies with this exact name, including this one
};

export type SearchOutput = {
  results: SearchResult[];
  total: number;
  page: number;
  pageSize: number;
  totalWithoutFilters: number;
  reason: Reason | null; // null when there are matches
  suggestions: string[];
};

// Groups in the order they are shown. A lower number comes first.
const EXACT_NUMBER = 1;
const EXACT_NAME = 2;
const EXACT_OLD_NAME = 3;
const PARTIAL = 4;

type Match = {
  company: Company;
  matchedOn: MatchedOn | null;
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

let nameCounts: Map<string, number> | null = null;

// Counts how many companies have each exact name, once.
function getNameCounts(): Map<string, number> {
  if (!nameCounts) {
    nameCounts = new Map();
    for (const { name } of getCompanies()) {
      nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
    }
  }
  return nameCounts;
}

export function searchCompanies(input: SearchInput): SearchOutput {
  const { query, state, status, page = 1 } = input;
  const hasFilter = Boolean(state || status);

  const problem = findProblem(query, hasFilter);
  const allMatches = problem ? [] : findMatches(query);
  const matches = allMatches
    .filter(({ company }) => !state || company.state === state)
    .filter(({ company }) => !status || company.status === status)
    .sort(query.trim() === "" ? compareAToZ : compareMatches);

  let reason: Reason | null = problem;
  if (!problem && allMatches.length === 0) reason = "no_match";
  else if (!problem && matches.length === 0) reason = "filtered_out";

  const start = (page - 1) * PAGE_SIZE;
  return {
    results: matches.slice(start, start + PAGE_SIZE).map(({ company, matchedOn }) => ({
      company,
      matchedOn,
      sameNameCount: getNameCounts().get(company.name) ?? 1,
    })),
    total: matches.length,
    page,
    pageSize: PAGE_SIZE,
    totalWithoutFilters: allMatches.length,
    reason,
    suggestions: reason === "no_match" ? suggestNames(query) : [],
  };
}

// No company name contains a digit, so a digit means a company number.
const isNumberSearch = (query: string) => /\d/.test(query);
const cleanNumber = (query: string) => query.toUpperCase().replace(/[^A-Z0-9]/g, "");

// Spots a query that is not worth searching, and says why.
function findProblem(query: string, hasFilter: boolean): Reason | null {
  if (query.trim() === "") return hasFilter ? null : "empty";
  if (isNumberSearch(query)) {
    return cleanNumber(query).length < MIN_NUMBER_LENGTH ? "too_short" : null;
  }

  // Letters of any language count, so Hindi text is "no match", not "too short".
  const letters = query.match(/\p{L}/gu) ?? [];
  if (letters.length < 2) return "too_short";

  // Something was typed in English letters, but only legal or ignored words.
  const onlyGeneric = cleanName(query).meaningful.length === 0 && /[a-z]/i.test(query);
  return onlyGeneric ? "too_generic" : null;
}

function findMatches(query: string): Match[] {
  if (query.trim() === "") {
    // Only filters were chosen, so start from every company.
    return getCompanies().map((company) => ({
      company,
      matchedOn: null,
      group: PARTIAL,
      score: 0,
      sameText: false,
      legalWords: 0,
    }));
  }

  if (isNumberSearch(query)) {
    const typed = cleanNumber(query);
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
  if (typed.length >= MIN_NUMBER_LENGTH && number.endsWith(typed)) return match(PARTIAL, 100);
  if (typed.length >= MIN_NUMBER_LENGTH && number.includes(typed)) return match(PARTIAL, 90);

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

function compareAToZ(a: Match, b: Match): number {
  return a.company.name.localeCompare(b.company.name) || compareMatches(a, b);
}
