type CalEvent = { title: string; start: string; end: string; location: string; description?: string };
const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");

/** A downloadable .ics as a data URI, so "Add to calendar" works with no backend. */
export function icsHref(e: CalEvent) {
  const body = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Front of House//Demo//EN", "BEGIN:VEVENT",
    `UID:${stamp(e.start)}-${e.title.replace(/\W/g, "")}@demo`,
    `DTSTAMP:${stamp(e.start)}`, `DTSTART:${stamp(e.start)}`, `DTEND:${stamp(e.end)}`,
    `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.location)}`,
    `DESCRIPTION:${esc(e.description ?? "Demo event")}`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}
