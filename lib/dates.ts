// A fixed English table rather than Intl/toLocaleDateString, so the server and the
// browser print the same text whatever locale each one runs in.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Formats YYYY, YYYY-MM or YYYY-MM-DD without timezone shifts. */
export function formatDate(date: string): string {
  // Month and day groups are nested, so a day can only appear after a month.
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(date);
  if (!m) throw new Error(`Bad date "${date}"`);
  const [, y, mo, d] = m;
  // Each missing part means the date is only known to that precision: print no more.
  if (!mo) return y;
  const month = Number(mo);
  if (month < 1 || month > 12) throw new Error(`Bad month in "${date}"`);
  if (!d) return `${MONTHS[month - 1]} ${y}`;
  const day = Number(d);
  // Date.UTC takes a zero-based month, so `month` here is the next month and day 0
  // rolls back to the last day of this one (29 Feb only in leap years). UTC keeps the
  // local timezone out of it.
  const last = new Date(Date.UTC(Number(y), month, 0)).getUTCDate();
  if (day < 1 || day > last) throw new Error(`Bad day in "${date}"`);
  return `${day} ${MONTHS[month - 1]} ${y}`;
}
