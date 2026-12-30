"use client";

import { useEffect, useRef, useState } from "react";
import type { Company, Count } from "@/lib/companies";
import { isTooLong } from "@/lib/search/limits";
import type { SearchOutput, SearchResult } from "@/lib/search/search";
import { Filters } from "./Filters";
import { FailedMessage, InvalidMessage, NoResults, TooLongMessage } from "./Messages";
import { Overview } from "./Overview";
import { Pagination } from "./Pagination";
import { ResultCard } from "./ResultCard";
import { SearchBox } from "./SearchBox";
import { Skeleton } from "./Skeleton";

const TYPING_PAUSE_MS = 250;
const TIMEOUT_MS = 10_000;

// What the address bar holds. All text, because an address is text.
export type Search = { q: string; state: string; status: string; page: string };

// The API puts the company's own fields next to matchedOn and sameNameCount.
export type ResultItem = Company & Omit<SearchResult, "company">;
export type SearchReply = Omit<SearchOutput, "results"> & { results: ResultItem[] };

// The last answer we got, and the search it belongs to.
type Answer = { search: Search; request: string } & (
  | { kind: "found"; reply: SearchReply }
  | { kind: "invalid"; message: string } // the API refused the input
  | { kind: "failed" } // offline, too slow, or a server error
);

function toParams(search: Search): string {
  const params = new URLSearchParams();
  // A very long query would make an address that servers refuse to open.
  if (search.q && !isTooLong(search.q)) params.set("q", search.q);
  if (search.state) params.set("state", search.state);
  if (search.status) params.set("status", search.status);
  if (search.page !== "1") params.set("page", search.page);
  return params.toString();
}

function readAddressBar(): Search {
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get("q") ?? "",
    state: params.get("state") ?? "",
    status: params.get("status") ?? "",
    page: params.get("page") || "1",
  };
}

const countText = (total: number) =>
  `${total} ${total === 1 ? "company" : "companies"} found`;

type Props = { initialSearch: Search; states: Count[]; statuses: Count[] };

export function CompanySearch({ initialSearch, states, statuses }: Props) {
  const [text, setText] = useState(initialSearch.q); // what is in the box now
  const [search, setSearch] = useState(initialSearch); // what we are searching for
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [attempt, setAttempt] = useState(1); // goes up on "Try again"
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const resultsArea = useRef<HTMLDivElement>(null);

  const hasFilter = Boolean(search.state || search.status);
  const tooLong = isTooLong(search.q.trim());
  const nothingAsked = search.q.trim() === "" && !hasFilter;
  const needsApi = !tooLong && !nothingAsked;
  const request = `${toParams(search)}#${attempt}`;
  const loading = needsApi && answer?.request !== request;

  // Asks the API whenever the search changes.
  useEffect(() => {
    if (!needsApi) return;
    const controller = new AbortController();
    const fail = () => setAnswer({ kind: "failed", search, request });
    const timeout = setTimeout(() => {
      controller.abort();
      fail();
    }, TIMEOUT_MS);

    async function load() {
      try {
        const response = await fetch(`/api/search?${toParams(search)}`, {
          signal: controller.signal,
        });
        const body = await response.json();
        // A newer search has started, so this reply is out of date.
        if (controller.signal.aborted) return;

        if (response.ok) setAnswer({ kind: "found", reply: body, search, request });
        else if (response.status === 400) {
          setAnswer({ kind: "invalid", message: body.error, search, request });
        } else fail();
      } catch {
        if (!controller.signal.aborted) fail();
      } finally {
        clearTimeout(timeout);
      }
    }
    load();

    // Runs when the search changes again: cancel the older request.
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [needsApi, request, search]);

  // Back and Forward change the address, so copy it into the page.
  useEffect(() => {
    function onBackOrForward() {
      clearTimeout(typingTimer.current);
      const fromAddress = readAddressBar();
      setSearch(fromAddress);
      setText(fromAddress.q);
    }
    window.addEventListener("popstate", onBackOrForward);
    return () => {
      window.removeEventListener("popstate", onBackOrForward);
      clearTimeout(typingTimer.current);
    };
  }, []);

  // Every change goes through here. "push" adds a step for the Back button,
  // "replace" does not, so Back never goes through a word letter by letter.
  function changeSearch(changes: Partial<Search>, history: "push" | "replace") {
    clearTimeout(typingTimer.current);
    const next = { ...search, q: text.trim(), ...changes };
    const sameList =
      next.q === search.q && next.state === search.state && next.status === search.status;
    if (!sameList) next.page = "1";
    if (sameList && next.page === search.page) return;

    const address = `${window.location.pathname}?${toParams(next)}`.replace(/\?$/, "");
    if (history === "push") window.history.pushState(null, "", address);
    else window.history.replaceState(null, "", address);
    setSearch(next);
  }

  function handleTyping(value: string) {
    setText(value);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(
      () => changeSearch({ q: value.trim() }, "replace"),
      TYPING_PAUSE_MS,
    );
  }

  // The button just pressed may disappear with the old answer. Moving the focus
  // to the results means keyboard users do not lose their place.
  const focusResults = () => resultsArea.current?.focus({ preventScroll: true });

  function searchFor(q: string) {
    setText(q);
    changeSearch({ q }, "push");
    focusResults();
  }

  function goToPage(page: number) {
    changeSearch({ page: String(page) }, "push");
    focusResults();
    window.scrollTo(0, 0);
  }

  function browse(filter: { state: string } | { status: string }) {
    changeSearch(filter, "push");
    focusResults();
    window.scrollTo(0, 0);
  }

  function clearFilters() {
    changeSearch({ state: "", status: "", page: "1" }, "push");
    focusResults();
  }

  function tryAgain() {
    setAttempt(attempt + 1);
    focusResults();
  }

  // One short sentence for screen readers, which read it out when it changes.
  function announcement(): string {
    if (tooLong) return "Your search is too long";
    if (nothingAsked || !answer) return "";
    if (answer.kind === "failed") return "The search failed";
    if (answer.kind === "invalid") return answer.message;
    const { total, page } = answer.reply;
    if (total === 0) return "No companies found";
    return `${countText(total)}${page > 1 ? `, page ${page}` : ""}`;
  }

  function renderAnswer() {
    if (tooLong) return <TooLongMessage length={[...search.q].length} />;
    if (nothingAsked) {
      return <Overview states={states} statuses={statuses} onChoose={browse} />;
    }
    // Earlier results stay on screen, faded. Anything else gives way to outlines.
    const hasOldResults = answer?.kind === "found" && answer.reply.total > 0;
    if (!answer || (loading && !hasOldResults)) return <Skeleton />;
    if (answer.kind === "failed") {
      return <FailedMessage onRetry={tryAgain} />;
    }
    if (answer.kind === "invalid") {
      return <InvalidMessage message={answer.message} onReset={clearFilters} />;
    }

    const { reply } = answer;
    if (reply.total === 0) {
      return (
        <NoResults
          query={answer.search.q}
          reply={reply}
          onSuggestion={searchFor}
          onClearFilters={clearFilters}
        />
      );
    }
    return (
      <>
        <p className="font-semibold">{countText(reply.total)}</p>
        <ul className="my-3 space-y-3">
          {reply.results.map((company, index) => (
            <ResultCard key={company.companyNumber} company={company} index={index} />
          ))}
        </ul>
        <Pagination
          page={reply.page}
          pageCount={Math.ceil(reply.total / reply.pageSize)}
          onChange={goToPage}
        />
      </>
    );
  }

  return (
    <>
      <form
        className="search-bar"
        onSubmit={(event) => {
          event.preventDefault();
          changeSearch({}, "replace"); // Enter searches without waiting
        }}
      >
        <SearchBox value={text} loading={loading} onChange={handleTyping} />
        <Filters
          states={states.map(({ name }) => name).sort()}
          statuses={statuses.map(({ name }) => name).sort()}
          state={search.state}
          status={search.status}
          onChange={(changes) => changeSearch(changes, "push")}
          onClear={clearFilters}
        />
      </form>

      <p role="status" className="sr-only">
        {loading ? "Searching…" : announcement()}
      </p>
      <div
        ref={resultsArea}
        role="region"
        aria-label="Search results"
        tabIndex={-1}
        className={`py-8 transition-opacity ${loading ? "opacity-60" : ""}`}
      >
        {renderAnswer()}
      </div>
    </>
  );
}
