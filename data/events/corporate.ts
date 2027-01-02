import type { Faq, Img, Meta, NavItem } from "./types";

export type TrackId = "machines" | "energy" | "capital" | "all";
export type Session = { id: string; start: string; end: string; title: string; who?: string; hall: string; track: TrackId; kind?: "break" };
export type Speaker = { name: string; role: string; org: string; topic: string };
export type Pass = { id: string; name: string; price: string; note: string };

const img = (f: string, alt: string, focus?: string): Img => ({ src: `/events/images/corporate/${f}.jpg`, alt, focus });

export const corporate = {
  meta: {
    title: "Northstar Future Summit 2027, Mumbai, 16 and 17 September",
    description: "Two days on machines, energy and capital for the people who have to decide. Agenda, speakers, venue and registration. A concept demo.",
  } satisfies Meta,
  name: ["Northstar", "Future Summit"],
  year: "2027",
  starts: "2027-09-16T09:00:00+05:30",
  ends: "2027-09-17T18:30:00+05:30",
  dateLine: "16 and 17 September 2027",
  venue: { name: "Meridian Hall", area: "Bandra Kurla Complex, Mumbai", coords: "19.0662° N, 72.8691° E" },
  lead: "Two days for people who make ten-\u2060year decisions and have to defend them every quarter.",
  nav: [
    { label: "Agenda", href: "#agenda" }, { label: "Speakers", href: "#speakers" },
    { label: "Venue", href: "#venue" }, { label: "Questions", href: "#faq" },
  ] satisfies NavItem[],
  about: {
    title: "When everything moves, find the one thing that doesn't.",
    body: [
      "Sailors steered by Polaris because every other star wandered. Northstar is built on the same idea: fewer trends, more fixed points.",
      "No panels of six. No sponsored keynotes. Every session ends with one decision the speaker would make differently today.",
    ],
  },
  tracks: [
    { id: "machines", bearing: 0, name: "Machines", text: "What intelligent systems can be trusted with, and who signs for them." },
    { id: "energy", bearing: 120, name: "Energy", text: "Grids, storage and heat in a country adding a Spain of demand every few years." },
    { id: "capital", bearing: 240, name: "Capital", text: "Patient money, impatient markets, and what gets built in between." },
  ] as { id: TrackId; bearing: number; name: string; text: string }[],
  cuts: {
    title: "Left off the programme",
    items: [
      { cut: "Panels of six", why: "One person, one argument, every time." },
      { cut: "Sponsored keynotes", why: "Partners pay for lunch. They don't pick speakers." },
      { cut: "The 19th minute", why: "Talks stop at 18. The lights come up either way." },
      { cut: "A 20-minute walk", why: "Three halls, 90 seconds apart." },
      { cut: "Delegate 1,801", why: "We cap it at 1,800 so you can find people twice." },
    ],
  },
  days: [
    {
      id: "d1", label: "Day 1", date: "Thu 16 Sep", sessions: [
        { id: "s1", start: "08:30", end: "09:30", title: "Doors, badges and filter coffee", hall: "Foyer", track: "all", kind: "break" },
        { id: "s2", start: "09:30", end: "09:50", title: "The fixed point", who: "Ira Vaswani", hall: "Polaris", track: "all" },
        { id: "s3", start: "10:00", end: "10:40", title: "An audit trail for machines that change their minds", who: "Kabir Anand-Rao", hall: "Vega", track: "machines" },
        { id: "s4", start: "10:00", end: "10:40", title: "Forty degrees at midnight: cooling a city of 22 million", who: "Dr. Nilofer Sayani", hall: "Altair", track: "energy" },
        { id: "s5", start: "11:10", end: "11:50", title: "The ten-year cheque", who: "Tobias Lindqvist", hall: "Vega", track: "capital" },
        { id: "s6", start: "12:00", end: "12:40", title: "Who signs for the model?", who: "Anjali Thottathil", hall: "Altair", track: "machines" },
        { id: "s7", start: "12:45", end: "14:00", title: "Lunch on the terrace", hall: "Level 3", track: "all", kind: "break" },
        { id: "s8", start: "14:00", end: "15:30", title: "Workshop: kill your favourite project", who: "Mei-Lin Okafor", hall: "Altair", track: "capital" },
        { id: "s9", start: "16:00", end: "16:40", title: "Batteries are a software problem", who: "Devraj Kulkarni", hall: "Polaris", track: "energy" },
        { id: "s10", start: "18:30", end: "21:00", title: "Observatory night: drinks, telescopes, no slides", hall: "Roof deck", track: "all" },
      ],
    },
    {
      id: "d2", label: "Day 2", date: "Fri 17 Sep", sessions: [
        { id: "s11", start: "09:00", end: "09:20", title: "What we got wrong in 2026", who: "Ira Vaswani", hall: "Polaris", track: "all" },
        { id: "s12", start: "09:30", end: "10:10", title: "The factory that schedules itself", who: "Rehaan Mistry", hall: "Vega", track: "machines" },
        { id: "s13", start: "09:30", end: "10:10", title: "A tariff people can actually read", who: "Dr. Nilofer Sayani", hall: "Altair", track: "energy" },
        { id: "s14", start: "10:40", end: "11:20", title: "Lending to things that don't exist yet", who: "Mei-Lin Okafor", hall: "Polaris", track: "capital" },
        { id: "s15", start: "11:30", end: "13:00", title: "Workshop: red-team your own roadmap", who: "Kabir Anand-Rao", hall: "Vega", track: "machines" },
        { id: "s16", start: "13:00", end: "14:15", title: "Lunch, seated by question rather than by company", hall: "Level 3", track: "all", kind: "break" },
        { id: "s17", start: "14:15", end: "14:55", title: "Heat pumps in Nagpur, and other unfashionable wins", who: "Devraj Kulkarni", hall: "Altair", track: "energy" },
        { id: "s18", start: "15:10", end: "15:50", title: "Family money, public markets", who: "Tobias Lindqvist", hall: "Vega", track: "capital" },
        { id: "s19", start: "16:30", end: "17:15", title: "One decision each: eight speakers, five minutes", who: "Everyone", hall: "Polaris", track: "all" },
      ],
    },
  ] as { id: string; label: string; date: string; sessions: Session[] }[],
  speakersNote: "Eight people, one talk each. They can see you too.",
  speakers: [
    { name: "Ira Vaswani", role: "Founder and chair", org: "Northstar Institute", topic: "The fixed point" },
    { name: "Kabir Anand-Rao", role: "Head of assurance", org: "Plumbline Systems", topic: "Auditing machines" },
    { name: "Dr. Nilofer Sayani", role: "Urban climate scientist", org: "Coastal Cities Lab", topic: "Cooling Mumbai" },
    { name: "Tobias Lindqvist", role: "Managing partner", org: "Longwater Capital", topic: "The ten-year cheque" },
    { name: "Anjali Thottathil", role: "General counsel", org: "Harbour & Finch", topic: "Liability and models" },
    { name: "Devraj Kulkarni", role: "Chief engineer", org: "Saffron Grid", topic: "Storage at scale" },
    { name: "Mei-Lin Okafor", role: "Director of portfolio", org: "Second Horizon Fund", topic: "Killing projects well" },
    { name: "Rehaan Mistry", role: "Plant operations lead", org: "Mistry Forge Works", topic: "Autonomous factories" },
  ] satisfies Speaker[],
  travel: {
    image: img("mumbai-night", "Mumbai's towers at night under fast-moving cloud"),
    mapQuery: "Bandra Kurla Complex, Mumbai",
    items: [
      { from: "Airport T2", bearing: 20, time: "20 min", text: "By cab via the BKC connector. Allow 45 minutes after 5 pm." },
      { from: "Metro", bearing: 95, time: "6 min walk", text: "BKC station, exit B. Follow the blue lights along the pavement." },
      { from: "By car", bearing: 190, time: "P2, Gate 5", text: "Parking is included with every pass. EV chargers are on level B1." },
      { from: "Stay", bearing: 305, time: "4 hotels", text: "Delegate rates within 1 km, from ₹8,900 a night. Codes come with your pass." },
    ],
  },
  partners: [
    { name: "Saffron Grid", style: "wide" }, { name: "plumbline", style: "mono" }, { name: "LONGWATER", style: "thin" },
    { name: "Harbour & Finch", style: "normal" }, { name: "second—horizon", style: "mono" }, { name: "MISTRY FORGE", style: "condensed" },
    { name: "Coastal Cities Lab", style: "thin" }, { name: "Kite & Co.", style: "wide" },
  ] as { name: string; style: "wide" | "mono" | "thin" | "normal" | "condensed" }[],
  faqs: [
    { q: "Can my company register a group?", a: "Yes. Five or more delegates get 15% off and one invoice. Register one person, then reply to the confirmation with the other names." },
    { q: "Will sessions be recorded?", a: "Keynotes in Polaris are recorded and shared with pass holders within ten days. Workshops aren't, so people can speak freely." },
    { q: "Can I transfer my pass?", a: "Until 10 September, to anyone at your company, at no charge. After that the badges are printed." },
    { q: "Do you issue GST invoices?", a: "Yes. Add your GSTIN after registering and the invoice arrives within a working day." },
    { q: "Is the venue step-free?", a: "All three halls, the terrace and the roof deck are. There's live captioning in Polaris and hearing loops in all halls." },
  ] satisfies Faq[],
  passes: [
    { id: "delegate", name: "Delegate", price: "₹24,000", note: "Both days, all halls" },
    { id: "founder", name: "Founder", price: "₹9,500", note: "Companies under 3 years old" },
    { id: "academic", name: "Academic", price: "₹2,500", note: "Students and faculty" },
    { id: "press", name: "Press", price: "By approval", note: "We reply in two days" },
  ] satisfies Pass[],
  register: {
    title: "Take your bearing.",
    bearing: "Every delegate gets a bearing. Find the person facing the opposite way and have lunch with them.",
    body: "Passes close on 3 September, or at 1,800. Sessions you added from the agenda are already ticked.",
  },
  archive: {
    title: "After the lights come up",
    body: "From the 2026 edition. Two weeks after the summit, this section becomes the full archive: talks, transcripts and photographs.",
    images: [
      img("audience", "Delegates listening in a dark auditorium"),
      img("mic", "A microphone in front of a blurred audience"),
      img("mumbai-blue", "The Mumbai skyline at blue hour"),
      img("mumbai-dusk", "Storm light over the towers of central Mumbai"),
    ],
    talks: [
      { title: "The case for boring infrastructure", length: "17:42" },
      { title: "We automated the wrong half", length: "16:05" },
      { title: "A grid built for weddings and cricket", length: "18:00" },
    ],
  },
  demoNote: "Concept demo. The summit, companies and speakers are fictional, and passes issued here are not valid anywhere. Your details stay in your browser.",
};
export const allSessions = corporate.days.flatMap((d) => d.sessions.map((s) => ({ ...s, day: d.label, date: d.date })));
