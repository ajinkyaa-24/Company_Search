// Points for how well one typed word matches one word of a name. 0 = no match.
const EXACT = 100;
const STARTS_WITH = 90;
const CLOSE_SPELLING = 90; // minus 10 for each mistake

export function allowedMistakes(typed: string): number {
  if (typed.length < 4) return 0;
  if (typed.length <= 5) return 1;
  if (typed.length <= 8) return 2;
  return 3;
}

// Counts the letters added, missing or changed between two words. Two swapped
// neighbouring letters count as one mistake.
export function countMistakes(a: string, b: string): number {
  // table[i][j] = mistakes between the first i letters of a and first j of b
  const table: number[][] = [];
  for (let i = 0; i <= a.length; i++) table.push([i]);
  for (let j = 1; j <= b.length; j++) table[0].push(j);

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const changed = a[i - 1] === b[j - 1] ? 0 : 1;
      table[i][j] = Math.min(
        table[i - 1][j] + 1, // extra letter
        table[i][j - 1] + 1, // missing letter
        table[i - 1][j - 1] + changed,
      );
      const swapped =
        i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      if (swapped) {
        table[i][j] = Math.min(table[i][j], table[i - 2][j - 2] + 1);
      }
    }
  }

  return table[a.length][b.length];
}

export function matchWord(typed: string, word: string, maxMistakes = 3): number {
  if (typed === word) return EXACT;
  if (word.startsWith(typed)) return STARTS_WITH;

  const allowed = Math.min(allowedMistakes(typed), maxMistakes);
  if (allowed === 0) return 0;
  // The difference in length is already that many mistakes, so skip the count.
  if (Math.abs(typed.length - word.length) > allowed) return 0;

  const mistakes = countMistakes(typed, word);
  return mistakes <= allowed ? CLOSE_SPELLING - mistakes * 10 : 0;
}

// Scores the typed words against the words of one name, from 0 to 100.
// The best of three ways of reading the typed text wins.
export function scoreName(typed: string[], name: string[]): number {
  if (typed.length === 0) return 0;

  return Math.max(
    scoreWordByWord(typed, name),
    scoreWithPairJoined(typed, name),
    scoreWithoutSpaces(typed, name),
  );
}

// Every typed word must match some word of the name, in any order.
function scoreWordByWord(typed: string[], name: string[]): number {
  let total = 0;
  for (const typedWord of typed) {
    const best = Math.max(...name.map((word) => matchWord(typedWord, word)));
    if (best === 0) return 0;
    total += best;
  }
  return total / typed.length;
}

// Joins two neighbouring typed words: "software blue peak" -> "software bluepeak".
function scoreWithPairJoined(typed: string[], name: string[]): number {
  let best = 0;
  for (let i = 0; i < typed.length - 1; i++) {
    const [first, second] = [typed[i], typed[i + 1]];
    // At most one mistake here. With more, a wrong short word would be hidden:
    // "my foods" would match "foods".
    const maxMistakes = first.length > 1 && second.length > 1 ? 1 : 0;
    const pair = Math.max(
      ...name.map((word) => matchWord(first + second, word, maxMistakes)),
    );
    if (pair === 0) continue;

    const others = [...typed.slice(0, i), ...typed.slice(i + 2)];
    const othersScore = others.length > 0 ? scoreWordByWord(others, name) : pair;
    if (othersScore === 0) continue;

    best = Math.max(best, (pair + othersScore * others.length) / (others.length + 1));
  }
  return best;
}

// Compares everything with no spaces: "bluepeaksoftware", "blue peak soft ware".
// Spelling mistakes are allowed only if the user typed one long word. Otherwise
// one badly wrong word could hide among correct ones.
function scoreWithoutSpaces(typed: string[], name: string[]): number {
  const maxMistakes = typed.length === 1 ? 3 : 0;
  return matchWord(typed.join(""), name.join(""), maxMistakes);
}
