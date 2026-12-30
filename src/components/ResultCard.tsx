"use client";

import { useState } from "react";
import { formatCapital, formatDate } from "@/lib/format";
import type { ResultItem } from "./CompanySearch";

export function ResultCard({ company }: { company: ResultItem }) {
  return (
    <li className="border p-4">
      <h2 className="text-lg font-bold">{company.name}</h2>
      {company.oldName && (
        <p>
          {/* Highlighted when the old name is the reason this company is here. */}
          {company.matchedOn === "old_name" ? (
            <mark>Formerly {company.oldName}</mark>
          ) : (
            <>Formerly {company.oldName}</>
          )}
        </p>
      )}
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4">
        <dt>Status</dt>
        <dd>{company.status}</dd>
        <dt>State</dt>
        <dd>{company.state}</dd>
        <dt>Incorporated</dt>
        <dd>{formatDate(company.incorporated)}</dd>
        <dt>Company number</dt>
        <dd>
          {company.companyNumber} <CopyButton text={company.companyNumber} />
        </dd>
        <dt>Paid-up capital</dt>
        <dd>{formatCapital(company.paidUpCapitalInr)}</dd>
      </dl>
      {company.sameNameCount > 1 && (
        <p className="mt-2">
          {company.sameNameCount} companies have this exact name. Check the number and
          date.
        </p>
      )}
    </li>
  );
}

function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      // Browsers block copying on pages that are not secure (https).
      setLabel("Could not copy");
    }
    setTimeout(() => setLabel("Copy"), 2000);
  }

  return (
    <button type="button" onClick={copy} className="border px-2">
      {label}
    </button>
  );
}
