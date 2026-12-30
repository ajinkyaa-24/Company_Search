import { NAV_LINKS, SITE_NAME } from "@/lib/site";
import { Logo } from "./Logo";

// Plain links on purpose: they load the page again, which also clears the
// current search. The search keeps its own state, so a Next.js Link would not.
export function SiteHeader() {
  return (
    <header className="border-b border-line bg-white">
      <div className="page-width flex min-h-16 items-center justify-between gap-2">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- see above */}
        <a href="/" aria-label={`${SITE_NAME}, home`} className="rounded-lg py-1">
          <Logo />
        </a>
        <nav aria-label="Main" className="flex sm:gap-2">
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              // The logo already leads home, so phones save the space.
              className={`nav-link ${href === "/" ? "hidden sm:flex" : "flex"}`}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
