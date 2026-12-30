import { MAX_QUERY_LENGTH } from "@/lib/search/limits";
import type { SearchReply } from "./CompanySearch";

const EXAMPLES = [
  { query: "vasundhara chemicals", note: "a misspelt name" },
  { query: "Lotusfield Healthcare Pvt Ltd", note: "an old name" },
  { query: "104384", note: "the last 6 digits of a company number" },
];

export function FirstVisit({ onExample }: { onExample: (query: string) => void }) {
  return (
    <div className="panel">
      <p>
        Search by a company&apos;s current name, old name or company number. Spelling
        does not have to be perfect. You can also choose a state or status to see every
        company in it.
      </p>
      <p className="mt-4 font-semibold">Try one of these:</p>
      <ul>
        {EXAMPLES.map(({ query, note }) => (
          <li key={query} className="mt-1 flex flex-wrap items-center gap-x-2">
            <button type="button" onClick={() => onExample(query)} className="link">
              {query}
            </button>
            <span className="text-muted">({note})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TooLongMessage({ length }: { length: number }) {
  return (
    <p className="panel">
      Your search has {length} characters. The limit is {MAX_QUERY_LENGTH}. Please
      shorten it.
    </p>
  );
}

export function FailedMessage({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="panel">
      <p>We could not search just now. Check your internet connection and try again.</p>
      <button type="button" onClick={onRetry} className="button mt-3">
        Try again
      </button>
    </div>
  );
}

// Only seen when someone edits the address by hand, such as ?state=Atlantis.
export function InvalidMessage(props: { message: string; onReset: () => void }) {
  return (
    <div className="panel">
      <p>{props.message}</p>
      <button type="button" onClick={props.onReset} className="button mt-3">
        Clear filters and go to page 1
      </button>
    </div>
  );
}

type NoResultsProps = {
  query: string;
  reply: SearchReply;
  onSuggestion: (query: string) => void;
  onClearFilters: () => void;
};

export function NoResults({ query, reply, onSuggestion, onClearFilters }: NoResultsProps) {
  const { reason, suggestions, totalWithoutFilters } = reply;

  if (reason === "too_short") {
    return (
      <p className="panel">
        That is too short to search. Type a distinctive word from the name, or at least
        4 characters of the company number.
      </p>
    );
  }

  if (reason === "too_generic") {
    return (
      <p className="panel break-words">
        &ldquo;{query}&rdquo; is not enough to find one company. Add a distinctive word
        from the name.
      </p>
    );
  }

  if (reason === "filtered_out") {
    return (
      <div className="panel">
        <p>
          {totalWithoutFilters} {totalWithoutFilters === 1 ? "match" : "matches"} outside
          your filters.
        </p>
        <button type="button" onClick={onClearFilters} className="button mt-3">
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="panel">
      <p className="break-words font-semibold">No company matches &ldquo;{query}&rdquo;.</p>
      {suggestions.length > 0 && (
        <>
          <p className="mt-4 font-semibold">Did you mean:</p>
          <ul>
            {suggestions.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => onSuggestion(name)}
                  className="link text-left"
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-4">
        Try fewer words, such as only the first word of the name, or search by company
        number.
      </p>
    </div>
  );
}
