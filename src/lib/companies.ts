import { readFileSync } from "node:fs";
import path from "node:path";

export type Company = {
  companyNumber: string;
  name: string;
  oldName: string | null;
  state: string;
  incorporated: string; // YYYY-MM-DD
  status: string;
  paidUpCapitalInr: number;
};

const EXPECTED_COUNT = 600;

const COLUMNS = [
  "company_number",
  "name",
  "old_name",
  "state",
  "incorporated",
  "status",
  "paid_up_capital_inr",
];

// Turns the CSV text into a list of companies, or throws a clear error.
// No value in our file contains a comma or a quote, so splitting on commas is
// enough. A row that breaks this rule is reported instead of being misread.
export function parseCompanies(csvText: string): Company[] {
  const [headerLine, ...lines] = csvText.trim().split(/\r?\n/);
  const header = headerLine.split(",");

  for (const column of COLUMNS) {
    if (!header.includes(column)) {
      throw new Error(`companies.csv: column "${column}" is missing`);
    }
  }

  const seenNumbers = new Set<string>();

  const companies = lines.map((line, index) => {
    const lineNumber = index + 2; // line 1 is the header
    const values = line.split(",");

    if (values.length !== header.length || line.includes('"')) {
      throw new Error(
        `companies.csv line ${lineNumber}: expected ${header.length} plain values`,
      );
    }

    const get = (column: string) => values[header.indexOf(column)].trim();

    const companyNumber = get("company_number");
    if (seenNumbers.has(companyNumber)) {
      throw new Error(
        `companies.csv line ${lineNumber}: company number ${companyNumber} is repeated`,
      );
    }
    seenNumbers.add(companyNumber);

    const capital = get("paid_up_capital_inr");
    if (!/^\d+$/.test(capital)) {
      throw new Error(
        `companies.csv line ${lineNumber}: capital "${capital}" is not a whole number`,
      );
    }

    return {
      companyNumber,
      name: get("name"),
      oldName: get("old_name") || null,
      state: get("state"),
      incorporated: get("incorporated"),
      status: get("status"),
      paidUpCapitalInr: Number(capital),
    };
  });

  if (companies.length !== EXPECTED_COUNT) {
    throw new Error(
      `companies.csv: expected ${EXPECTED_COUNT} companies, found ${companies.length}`,
    );
  }

  return companies;
}

let cachedCompanies: Company[] | null = null;

// Reads the file the first time it is called, then reuses the list in memory.
export function getCompanies(): Company[] {
  if (!cachedCompanies) {
    const filePath = path.join(process.cwd(), "data", "companies.csv");
    cachedCompanies = parseCompanies(readFileSync(filePath, "utf8"));
  }
  return cachedCompanies;
}

// The values a user can filter by, taken from the data itself.
export function getStates(): string[] {
  return [...new Set(getCompanies().map((company) => company.state))].sort();
}

export function getStatuses(): string[] {
  return [...new Set(getCompanies().map((company) => company.status))].sort();
}

export type Count = { name: string; count: number };

// How many companies each state and status has, largest first.
export function getOverview(): { states: Count[]; statuses: Count[] } {
  const countBy = (field: "state" | "status"): Count[] => {
    const counts = new Map<string, number>();
    for (const company of getCompanies()) {
      counts.set(company[field], (counts.get(company[field]) ?? 0) + 1);
    }
    return [...counts]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  };
  return { states: countBy("state"), statuses: countBy("status") };
}
