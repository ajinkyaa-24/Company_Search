# Company search

A search page over 600 made-up Indian companies. People rarely type a company's registered name correctly, so it finds the right one even when the name is misspelt, out of date or shared by several companies. It is built for CAs, lawyers and business owners, on phones and laptops.

**Live link:** https://company-search-beta.vercel.app

## What it does

- Finds companies by current name, old name or company number, with spelling mistakes allowed
- Shows the number, full date, state, status and capital, because 308 of the 600 companies share their exact name with another
- Filters by state and status, with an overview on the first screen to browse by either one
- Keeps the search in the address bar, so refresh, Back and shared links work
- Explains what to try next when a search is too short, too general, too long, hidden by filters or has no match

Some searches to try:

| Search | What it shows |
|---|---|
| `vasundhara chemicals` | A misspelling. The registered name is Vasundhra |
| `Manthan Logistics (P) Ltd` | Five different companies with one name |
| `Udayan Healthcare Limited` | Two companies with this name now, then one that used to have it |
| `104384` | The last 6 digits of a company number |

## Run and test it

You need Node.js 24, or 22.13 and later versions of 22.

```bash
npm install
npm run dev      # open http://localhost:3000
npm test         # search and API tests
npm run lint
npm run build
```

There are no keys, settings or database to set up.

## How a search travels through the code

1. `src/components/CompanySearch.tsx` waits until typing has paused for 250 ms, updates the address bar and calls `/api/search`. If a new search starts, the older request is cancelled, so a slow old reply cannot replace a newer one.
2. `src/app/api/search/route.ts` receives the request. `src/lib/search/validate.ts` refuses bad input with a message that names the problem.
3. `src/lib/search/clean.ts` turns the text into comparable words. "Pvt" becomes "private", and legal words (private, limited, india) are separated from the words that identify the company. Common extra words (M/s, the, and, co, company) are ignored.
4. `src/lib/search/score.ts` compares each typed word with each word of the name: exact is best, then "starts with", then close spelling.
5. `src/lib/search/search.ts` applies the filters, sorts the matches and returns 20 per page. If nothing matched, `suggest.ts` looks for up to 3 close names.
6. The page draws the results, or the message that fits the reason.

The companies come from `data/companies.csv`. `src/lib/companies.ts` reads and checks the file once for each server that starts, then keeps the list in memory.

## Main decisions

- **No database.** 600 rows that never change fit easily in memory. A new server reads one small file.
- **Our own search code.** The rules are specific to company names, and every result can be explained.
- **Allowed mistakes depend on word length.** Under 4 letters none, 4 to 5 letters one, 6 to 8 letters two, 9 or more three. Two swapped neighbouring letters count as one mistake.
- **Every meaningful word must match.** Otherwise `tata motors` would return companies that have nothing to do with it.
- **Order of results.** Exact number, exact current name, exact old name, then everything else by score. In a tie, active companies come first, then the newest.
- **Same-name companies are pointed out.** The card says how many companies share the name, and the number and date are easy to compare.
- **Suggestions need the distinctive word.** The second word of a name is only the industry, so `tata steel` does not suggest every steel company.

## Known limits

- An unexpected extra word, such as "group", stops a search from matching. The right name is then usually offered as a suggestion.
- A half-typed word that also has a spelling mistake is often not found until more of it is typed.
- Names typed in Hindi or another Indian script are not matched.
- With millions of companies, comparing every name on each search would be too slow.

## With millions of companies

- Move the data to a database such as PostgreSQL, with an index on the company number.
- Find candidates in two steps: use a search index (for example three-letter pieces of each name) to pick a few hundred likely names, then rank only those with the scoring used here.
- Load changes regularly instead of shipping a file with the code.
- Remember common searches for a short time, and limit how many requests one visitor can send.

## An AI mistake, and how it was fixed

This project was built with Claude Code, one approved phase at a time.

When a search finds nothing, the page offers close names. Claude's first version allowed one extra spelling mistake in these suggestions. For `tata motors` it then offered food companies, because "motors" is only three letters away from "foods".

A test caught it: `tata motors` was expected to suggest nothing. The extra mistake is now allowed only in words of 7 letters or more. Trying real company names afterwards showed a second weak spot, where `tata steel` suggested unrelated steel companies, so the distinctive first word must now match too. Both cases are in `tests/api.test.ts`.
