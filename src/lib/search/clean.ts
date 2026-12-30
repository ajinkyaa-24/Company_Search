import { matchWord } from "./score";

export type CleanName = {
  original: string; // lower case, but with its punctuation
  full: string; // every word, used to spot an exact full name
  meaningful: string[]; // the words that identify the company
  legal: string[]; // private, limited, india
};

const SHORT_FORMS: Record<string, string> = { pvt: "private", ltd: "limited" };
const LEGAL_WORDS = ["private", "limited", "india"];

// People often add these, but no company name in the data contains them.
const IGNORED_WORDS = ["the", "and", "co", "company"];

// Turns a name, or what the user typed, into words we can compare.
// "Udayan Foods (India) Pvt. Ltd." -> udayan foods india private limited
export function cleanName(text: string): CleanName {
  const words = text
    .normalize("NFD")
    .replace(/\p{M}/gu, "") // é -> e
    .toLowerCase()
    .replace(/\bm\/s\b/g, " ") // M/s, written before a company name on invoices
    .replace(/['’]/g, "") // manthan's -> manthans
    .replace(/\(\s*p\s*\)/g, " private ") // (P) Ltd
    .replace(/\b(pvt|private)(ltd|limited)\b/g, "$1 $2") // PvtLtd
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !IGNORED_WORDS.includes(word))
    .map((word) => SHORT_FORMS[word] ?? fixLegalWord(word))
    // "P Ltd": a lone "p" means private only when "limited" comes next.
    .map((word, i, all) => (word === "p" && all[i + 1] === "limited" ? "private" : word));

  return {
    original: text.trim().toLowerCase(),
    full: words.join(" "),
    meaningful: words.filter((word) => !LEGAL_WORDS.includes(word)),
    legal: words.filter((word) => LEGAL_WORDS.includes(word)),
  };
}

// A misspelt or half-typed "private" or "limited" should not spoil a search.
// "India" is left out because "indra" could be the start of "Indrayani".
function fixLegalWord(word: string): string {
  if (word.length < 3) return word;
  const match = ["private", "limited"].find((legal) => matchWord(word, legal, 2) > 0);
  return match ?? word;
}
