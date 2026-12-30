import { getCompanies } from "@/lib/companies";
import { cleanName } from "./clean";
import { allowedMistakes, countMistakes, matchWord } from "./score";

const MAX_SUGGESTIONS = 3;
const LOOSE_MATCH = 50;
// In shorter words an extra mistake goes too far: "motors" would become "foods".
const MIN_LENGTH_FOR_EXTRA_MISTAKE = 7;

// Used only when a search finds nothing. Less strict than the real search:
// half of the typed words are enough, and longer words may have one more mistake.
// The first word of the name must be one of them, because the second is only the
// industry: "tata steel" should not suggest every steel company.
export function suggestNames(query: string): string[] {
  const typed = cleanName(query).meaningful;
  if (typed.length === 0) return [];

  // One suggestion for each pair of meaningful words, so the user does not get
  // "Quillon Steels Limited" and "Quillon Steels Private Limited" side by side.
  const best = new Map<string, { name: string; score: number }>();

  for (const { name } of getCompanies()) {
    const words = cleanName(name).meaningful;
    if (!typed.some((typedWord) => looseMatch(typedWord, words[0]) > 0)) continue;

    const scores = typed.map((typedWord) =>
      Math.max(...words.map((word) => looseMatch(typedWord, word))),
    );
    const matched = scores.filter((score) => score > 0).length;
    if (matched * 2 < typed.length) continue;

    const score = scores.reduce((sum, value) => sum + value, 0);
    const key = words.join(" ");
    if (!best.has(key)) best.set(key, { name, score });
  }

  return [...best.values()]
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, MAX_SUGGESTIONS)
    .map(({ name }) => name);
}

function looseMatch(typed: string, word: string): number {
  const score = matchWord(typed, word);
  if (score > 0 || typed.length < MIN_LENGTH_FOR_EXTRA_MISTAKE) return score;
  return countMistakes(typed, word) <= allowedMistakes(typed) + 1 ? LOOSE_MATCH : 0;
}
