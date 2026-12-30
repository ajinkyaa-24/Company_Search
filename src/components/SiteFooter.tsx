import { ABOUT, CONTACT, QUICK_LINKS, SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-width grid gap-8 py-10 md:grid-cols-[2fr_1fr_1fr] md:gap-12">
        <section id="about">
          <h2 className="text-lg font-bold">About us</h2>
          <p className="mt-3 max-w-md">{ABOUT}</p>
        </section>

        <nav aria-label="Quick links">
          <h2 className="text-lg font-bold">Quick links</h2>
          <ul className="mt-1">
            {QUICK_LINKS.map(({ label, href }) => (
              <li key={label}>
                <a href={href} className="footer-link">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <section id="contact">
          <h2 className="text-lg font-bold">Contact</h2>
          <address className="mt-3 space-y-3 not-italic">
            <p>{CONTACT.email}</p>
            <p>{CONTACT.phone}</p>
            <p>{CONTACT.address}</p>
          </address>
        </section>
      </div>
      <div className="border-t border-white/20">
        <p className="page-width py-4 text-sm">
          © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
