/** Formats ISO strings that carry their own offset (e.g. "2027-12-10T10:00:00+05:30") in event-local time. */
const D = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function parts(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const [hh = 0, mm = 0] = iso.slice(11, 16).split(":").map(Number);
  const weekday = D[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return { y, d, hh, mm, weekday, month: M[m - 1] };
}
export const longDate = (iso: string) => {
  const p = parts(iso);
  return `${p.weekday}, ${p.d} ${p.month} ${p.y}`;
};
export const shortDate = (iso: string) => {
  const p = parts(iso);
  return `${p.weekday.slice(0, 3)} ${p.d} ${p.month.slice(0, 3)}`;
};
export const time = (iso: string) => {
  const p = parts(iso);
  const h = p.hh % 12 || 12;
  return `${h}${p.mm ? `:${String(p.mm).padStart(2, "0")}` : ""} ${p.hh < 12 ? "am" : "pm"}`;
};
