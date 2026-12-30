// The text in the header and footer, kept in one place.
export const SITE_NAME = "Company Search";

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse", href: "/#browse" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export const QUICK_LINKS = [
  { label: "Active companies", href: "/?status=Active" },
  { label: "Amalgamated companies", href: "/?status=Amalgamated" },
  { label: "Struck-off companies", href: "/?status=Strike+Off" },
  { label: "Companies in liquidation", href: "/?status=Under+Liquidation" },
];

export const ABOUT =
  "Company Search helps CAs, lawyers and business owners find the right company and check its key details, even when they only have an old name or part of a number.";

// SAMPLE DATA: replace with real details before a real launch.
export const CONTACT = {
  email: "hello@example.com",
  phone: "+91 00000 00000",
  address: "123 Sample Street, Mumbai 400000",
};
