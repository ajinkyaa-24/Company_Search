# FileSure company search: development plan

A search page over 600 made-up companies that finds the right one even when the name is misspelt, outdated or shared by several companies. Built as if it were going live for CAs, lawyers and business owners.

Deadline: Friday 1 January 2027, 11:59 pm IST. One submission only.

| Phase | Result | Status |
|---|---|---|
| 1. Setup and first deploy | Live link showing "600 companies" | Approved on laptop; live link postponed to phase 7 |
| 2. Search engine | Tested search code, no screen | Approved |
| 3. API | `/api/search` works live | Approved on laptop; live check in phase 7 |
| 4. Search page | A usable page, plain styling | Approved |
| 5. Design and phone | Polished on phone and laptop | Approved; real-phone check on the live link |
| 6. Break it and fix it | All checks pass, README done | Approved on laptop; live checks in phase 7 |
| 7. Final deploy and submit | Four working links sent | In progress |

Target: phases 1 to 5 on 31 December, phases 6 and 7 on 1 January.

## Rules for every phase

1. Read "Shared reference" and the current phase before writing code.
2. Build only the current phase. Do not start the next one.
3. Do not add a database, sign-in, or any package not named here without asking.
4. Never edit `data/companies.csv`.
5. Never weaken or delete a test to make it pass. Fix the code, or explain why the test is wrong.
6. At the end: run `npm test` (from phase 2), `npm run lint` and `npm run build`. Report what changed, what was checked and anything not working. Then stop.
7. The owner does the "Owner checks" by hand and approves the phase. The AI assistant then updates the status table, commits and pushes. Only then does the next phase start.

If a phase goes wrong: describe the exact input, what happened and what should have happened. Fix that one problem and add a test for it. If the fix makes things worse, go back to the last commit.

---

# Shared reference

## Stack

- Next.js (App Router) and TypeScript, using the versions `create-next-app` installs
- Tailwind CSS for styling, Vitest for tests, Vercel for hosting
- No database. The server reads the CSV once and keeps the list in memory

## Folders

```
data/companies.csv        source file, unchanged
src/lib/companies.ts      reads and checks the CSV
src/lib/search/           clean, score, search: plain functions, no UI code
src/app/api/search/       checks input, calls search, returns JSON
src/app/page.tsx          the page
src/components/           search box, filters, result card, messages
tests/                    search and API tests
ai-chats/                 every AI chat, as Markdown
```

How the parts connect: page -> `/api/search` -> search functions -> companies in memory -> JSON -> page. The page never reads the CSV itself.

## Data facts

Columns: `company_number, name, old_name, state, incorporated, status, paid_up_capital_inr`

- 600 rows, clean, unique company numbers. 90 have an old name
- 308 companies share their exact name with another; up to 5 share one name
- Same name, state and status can still be different companies. Show full date, number and capital too
- 35 old names say "Pvt Ltd"; current names are spelt out in full
- 30 old names are also the current name of a different company
- "India" and "(India)" both appear
- Every name is two meaningful words plus legal words (Private, Limited, India)
- Statuses: Active 339, Amalgamated 91, Strike Off 85, Under Liquidation 85
- States: Delhi, Gujarat, Karnataka, Kerala, Maharashtra, Rajasthan, Tamil Nadu, Telangana, Uttar Pradesh, West Bengal
- The industry code inside the company number does not fit the names. Do not show an industry

---

# Phase 1: Setup and first deploy

**Goal:** prove the app, the data and the hosting work together before building features.

**Build**
- Next.js app with TypeScript, Tailwind, ESLint and the folders above
- `companies.ts`: read the CSV on the server, convert capital to a number, blank old name to `null`
- Stop with a clear error if a column is missing, a company number repeats, or the count is not 600
- A plain page showing the count taken from the loaded data, not typed in
- Make sure Vercel includes the CSV in the deployment (`outputFileTracingIncludes` in the Next.js config)

**Do not build:** search, filters, design.

**Owner checks**
- [ ] Runs on the laptop and shows "600 companies"
- [ ] Repository is public and contains the CSV and this plan
- [ ] The Vercel link opens in a private window without signing in and shows "600 companies"

Owner decision, 31 December: the first Vercel deploy waits until the whole project is built. The Vercel check above moves to phase 7, and "live" checks in phases 3 to 6 are done on the laptop first.

---

# Phase 2: Search engine

**Goal:** get the hardest part right, with tests, before any screen exists.

**Build:** one function that takes a query, state, status and page, and returns ranked results.

**Name search**
1. Clean: lower case, remove punctuation, treat Pvt as Private and Ltd as Limited.
2. Separate legal words (private, limited, india) from meaningful words. Score on the meaningful words. Ignore common extra words that no name contains: M/s, the, and, co, company (added in phase 6, approved by the owner).
3. Compare each typed word with each name word: exact is best, then "starts with", then close spelling. Swapped neighbouring letters count as one mistake.
4. Allowed mistakes by typed word length: under 4 letters 0; 4 to 5 letters 1; 6 to 8 letters 2; 9 or more 3.
5. Every meaningful word typed must match something. Word order does not matter.
6. Also compare with spaces removed, so "blue peak" finds "Bluepeak".
7. Search current and old names, and record which one matched.

**Number search**
- Ignore case, spaces and hyphens
- A full number returns that company. A full-length number with 1 or 2 wrong characters still finds it
- Part of a number works from 4 characters. Matches at the end of the number come first, so the last 6 digits find one company

**Order of results**
1. Exact company number
2. Exact full current name
3. Exact full old name
4. Everything else by score, with current-name matches above equal old-name matches
5. Ties: legal words the user typed, then Active first, then newest first, then company number

"Active first" is the default; the owner confirms it before this phase starts.

**Tests:** use real rows from the CSV and cover:

| Search | Expected |
|---|---|
| `vasundhara chemicals` | Vasundhra Chemicals companies first |
| `sahyadri foods` | Sahyadriya Foods first |
| `blue peak software` | Bluepeak Software first |
| `softwre lotusfeild` | Lotusfield Software first |
| `Manthan Logistics Private Limited` | The 5 companies with that exact name come first |
| `Yashodeep Agro Private Limited` with Delhi | Exactly 2 with that exact name, listed first |
| `Udayan Healthcare Limited` | 2 current-name matches, then Vasundhra Packaging Limited marked as an old-name match |
| `Lotusfield Healthcare Pvt Ltd` | Includes both companies that used to have this name |
| `U42279DL2015PLC104384`, lower case, and `104384` | Udayan Healthcare Limited, Delhi |
| `tata motors`, `asdfgh`, `!!!` | No results |

Also test: every one of the 600 company numbers finds its own company, and every exact current name puts a company with that name first.

**Do not build:** API or screen.

**Owner checks**
- [ ] All tests pass
- [ ] Try 10 misspellings of your own that are not in this plan. Turn any failure into a test

---

# Phase 3: API

**Goal:** the backend answers every request sensibly, including bad ones.

**Build:** `GET /api/search?q=&state=&status=&page=`

- 20 results per page
- `state` and `status` accept one value each; blank means all
- The reply contains: `results`, `total`, `page`, `pageSize`, `totalWithoutFilters`, `reason` and `suggestions`
- Each result contains all company fields, `matchedOn` (name, old name or number) and `sameNameCount` (how many companies share the exact name)

| Input | Reply |
|---|---|
| Blank, no filters | 200, no results, `reason: empty` |
| Blank, with a filter | 200, all companies in that filter, A to Z |
| One character, or symbols only | 200, no results, `reason: too_short` |
| Only legal words, such as `private limited` | 200, no results, `reason: too_generic` |
| Over 100 characters | 400, "too long" message (longest name is 45) |
| Unknown state or status, or a bad page number | 400, message naming the problem |
| No match | 200, `reason: no_match`, up to 3 close company names if any are reasonable |
| Matches exist but filters hide them | 200, `reason: filtered_out`, with `totalWithoutFilters` |
| Unexpected failure | 500, plain message, no technical details |

**Tests:** one for each row above except the last.

**Owner checks**
- [ ] Open the live API link with `?q=vasundhara%20chemicals` and see results
- [ ] Try each bad input above in the browser

---

# Phase 4: Search page

**Goal:** a complete, usable page. Keep styling plain.

**Build**
- Large search box with a visible label: name, old name or company number
- State and status filters, and a "Clear filters" button when one is on
- Results update shortly after typing stops (about 250 ms). A slow older reply must never replace a newer one
- Search, filters and page are kept in the address bar, so refresh, Back and shared links work
- Result count and page controls

**Each result shows**
- Name, and "Formerly ..." whenever there is an old name, highlighted when it is why the result matched
- Status as words, not only colour
- State, full incorporation date (such as 12 Jan 2015), company number with a copy button
- Capital in Indian format (such as Rs 2.72 crore)
- When names repeat: "5 companies have this exact name. Check the number and date."

**Messages**

| Situation | What the user sees |
|---|---|
| First visit | A heading that says what the site is for, the search bar and a clickable overview in shades of blue: a row of status numbers, then a vertical bar graph of states. The owner removed the intro text and examples after phase 6, then added the overview because the page looked blank |
| Loading | A light loading state, without the page jumping |
| Too short or too generic | Ask for a distinctive word from the name |
| Too long | Say the limit. Do not cut the text silently |
| No match | Repeat the search, offer close names, suggest fewer words or the company number |
| Hidden by filters | "3 matches outside your filters", with a button to clear them |
| Error or offline | Plain message and a "Try again" button; the typed text stays |

**Do not build:** company detail pages, sign-in, downloads.

**Owner checks**
- [ ] Every message above appears when it should
- [ ] Refresh and Back keep the search
- [ ] Ask someone to find a company without telling them how. Note where they hesitate

---

# Phase 5: Design and phone

**Goal:** make it clear, trustworthy and pleasant.

**Before coding:** the owner looks at filesure.in and decides the feel, one main colour, the font, and what stands out most in a result. Write those choices here:

- Feel: calm, clean and official, like a good record-keeping tool
- Main colour: deep blue `#1D4ED8`, on white and light grey
- Font: Inter
- Most important thing in a result: company name, then number and date

Owner decision after phase 6: a bolder look around the same cards. A blue band at the top, a large search bar that stays in view while scrolling, card outlines while loading, and short movements that switch off for people who turn animations off. A header (logo and links) and a footer (about, quick links, contact, copyright) were added at the owner's request. The contact details are sample data in `src/lib/site.ts`. The search box label is now only for screen readers, with a short hint inside the box. The owner also removed the "made up" note; the page description still says the companies are made up.

To check the live data, the first screen must say "browse all 600 companies". It is counted from the loaded CSV.

**Build**
- Consistent spacing, type sizes and colours, set in one place
- Company name strongest; number and date easy to compare down the list
- Phone: one column, comfortable buttons, no sideways scrolling at 360 px wide
- Laptop: use the width without stretching text lines
- Accessibility: works by keyboard with visible focus, labels on all controls, readable contrast, result count announced to screen readers
- Page title, description, icon, and a small note that the companies are made up

**Do not change:** search rules or the API.

**Owner checks**
- [ ] Try it on a real phone and on a laptop
- [ ] Use it with only the keyboard
- [ ] Two companies with the same name can be told apart in a few seconds
- [ ] All tests still pass

---

# Phase 6: Break it and fix it

**Goal:** find the problems before the reviewers do.

**Test on the laptop first.** The owner chose to deploy last, so these are repeated on the live link in phase 7.
- [ ] Every search in the phase 2 table
- [ ] `private limited`, `india`, `a`, spaces only, `!!!`, an emoji
- [ ] 5,000 pasted characters
- [ ] `<script>alert(1)</script>` appears as plain text
- [ ] A good name with the wrong state chosen
- [ ] Very fast typing, then clearing the box
- [ ] Internet turned off in the middle of a search
- [ ] 10 fresh misspellings from someone who has not seen the project
- [ ] Browser console shows no errors

Fix one problem at a time. Add a test for each search bug. Write down one real AI mistake: how it was noticed and how it was fixed.

**README:** what it does, live link, how to run and test it, how a search travels through the code, main decisions, known limits, and what would change for millions of companies.

---

# Phase 7: Final deploy and submit

- [ ] Final code pushed; Vercel shows the latest commit as live
- [ ] Phase 6 checks repeated on the live link, and the page tried on a real phone
- [ ] Every AI chat about this project (Claude, Antigravity and any other) exported unedited to `ai-chats/` as `.md`
- [ ] Each export opened and checked: the owner's own messages appear in full
- [ ] No passwords, keys or private details in the repository
- [ ] Share links created for the Claude chats, up to 10
- [ ] Video recorded: about 5 minutes, 10 at most, showing screen, face and voice, in the owner's own words and not read from a script
- [ ] Video covers: using the page, one search traced from input to result, what could go wrong, decisions made, how the AI was steered, one AI mistake and its fix
- [ ] Live page, repository, chats and video all open in a private window
- [ ] Submit at https://careers.filesure.in/project/send well before 11:59 pm. It can be sent only once
