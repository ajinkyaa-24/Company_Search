import { SITE_NAME } from "@/lib/site";

// A magnifying glass over a small graph. The same drawing is in app/icon.svg.
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-9 shrink-0">
        <rect width="32" height="32" rx="7" fill="#1d4ed8" />
        <g fill="none" stroke="#fff" strokeLinecap="round">
          <circle cx="14" cy="14" r="8" strokeWidth="2.5" />
          <path d="M20 20l6 6" strokeWidth="3" />
          <path d="M10.8 17v-2M14 17v-6M17.2 17v-4" strokeWidth="2" />
        </g>
      </svg>
      {/* Two short lines on a phone, one line on wider screens. */}
      <span className="w-min leading-tight font-bold sm:w-auto sm:text-lg">{SITE_NAME}</span>
    </span>
  );
}
