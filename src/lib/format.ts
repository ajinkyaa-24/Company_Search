const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const LAKH = 100_000;
const CRORE = 100 * LAKH;

// "2015-01-12" -> "12 Jan 2015". Done by hand because the Date object can move
// a date by one day, depending on the time zone.
export function formatDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

// 27200000 -> "Rs 2.72 crore", 200000 -> "Rs 2 lakh"
export function formatCapital(rupees: number): string {
  const twoDecimals = (value: number) => Number(value.toFixed(2));
  if (rupees >= CRORE) return `Rs ${twoDecimals(rupees / CRORE)} crore`;
  if (rupees >= LAKH) return `Rs ${twoDecimals(rupees / LAKH)} lakh`;
  return `Rs ${rupees.toLocaleString("en-IN")}`;
}
