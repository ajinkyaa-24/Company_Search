"use client";

import { useState } from "react";
import { formatCapital, formatDate } from "@/lib/format";
import type { ResultItem } from "./CompanySearch";
import { Icon } from "./Icon";

const STATUS_COLOURS: Record<string, string> = {
  Active: "bg-active-pale text-active",
  Amalgamated: "bg-amalgamated-pale text-amalgamated",
  "Strike Off": "bg-strike-off-pale text-strike-off",
  "Under Liquidation": "bg-liquidation-pale text-liquidation",
};

type Props = { company: ResultItem; index: number };

export function ResultCard({ company, index }: Props) {
  // Each card appears just after the one above it. The wait stops growing after
  // 8 cards, so nobody waits for the end of the list.
  const animationDelay = `${Math.min(index, 8) * 35}ms`;

  return (
    <li className="panel card" style={{ animationDelay }}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h2 className="text-lg font-bold sm:text-xl">{company.name}</h2>
        <p
          className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLOURS[company.status] ?? "bg-page"}`}
        >
          <span className="sr-only">Status: </span>
          {company.status}
        </p>
      </div>

      {company.oldName && (
        <p className="mt-1">
          {/* Highlighted when the old name is the reason this company is here. */}
          {company.matchedOn === "old_name" ? (
            <mark className="bg-highlight px-1">Formerly {company.oldName}</mark>
          ) : (
            <span className="text-muted">Formerly {company.oldName}</span>
          )}
        </p>
      )}

      {/* Fixed column widths, so numbers and dates line up from card to card. */}
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-[19rem_8rem_8rem_1fr]">
        <Detail label="Company number" className="col-span-2 md:col-span-1">
          <span className="flex flex-wrap items-center gap-x-2">
            <span className="font-mono font-semibold">{company.companyNumber}</span>
            <CopyButton text={company.companyNumber} />
          </span>
        </Detail>
        <Detail label="Incorporated" className="col-span-2 md:col-span-1">
          <span className="font-semibold">{formatDate(company.incorporated)}</span>
        </Detail>
        <Detail label="State">{company.state}</Detail>
        <Detail label="Paid-up capital">{formatCapital(company.paidUpCapitalInr)}</Detail>
      </dl>

      {company.sameNameCount > 1 && (
        <p className="mt-3 text-sm text-muted">
          {company.sameNameCount} companies have this exact name. Check the number and
          date.
        </p>
      )}
    </li>
  );
}

type DetailProps = { label: string; className?: string; children: React.ReactNode };

function Detail({ label, className, children }: DetailProps) {
  return (
    <div className={className}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="md:flex md:min-h-11 md:items-center">{children}</dd>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      // Browsers block copying on pages that are not secure (https).
      setResult("failed");
    }
    setTimeout(() => setResult(null), 2000);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy company number ${text}`}
        title="Copy"
        className={`icon-button ${result === "copied" ? "text-active" : "text-brand"}`}
      >
        <Icon name={result === "copied" ? "tick" : "copy"} />
      </button>
      <span aria-live="polite" className={result === "failed" ? "text-sm" : "sr-only"}>
        {result === "copied" && "Copied"}
        {result === "failed" && "Could not copy"}
      </span>
    </>
  );
}
