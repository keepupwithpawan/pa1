import type { Meta } from "./types";
import { site } from "./site";

export const hub = {
  meta: {
    title: "Front of House: white-label event websites by Pawan Kamat",
    description:
      "White-label websites for weddings, summits, festivals and private celebrations, built for event agencies in India. See four working demos.",
  } satisfies Meta,
  hero: {
    headline: "You run the event. I build the part guests see first.",
    lead: "White-label websites for weddings, summits, launches, festivals and family celebrations. Designed around your event, delivered under your agency's name.",
  },
  demosIntro: {
    title: "Four events. Four websites. Nothing reused.",
    body: "Concept demos for fictional clients. Open them on your phone, the way guests would. The forms work, so try an RSVP.",
  },
  demos: [
    {
      id: "wedding", href: "/events/wedding", kind: "Destination wedding", name: "Aarav & Meera",
      where: "Udaipur, December 2027",
      proves: "Five functions, three days, one guest list. Dress codes come with colour swatches, and the RSVP asks about each function.",
    },
    {
      id: "corporate", href: "/events/corporate", kind: "Corporate summit", name: "Northstar Future Summit",
      where: "Mumbai, September 2027",
      proves: "Delegates add the sessions they want and the registration form already knows. Their badge fills in, and swings, as they type.",
    },
    {
      id: "festival", href: "/events/festival", kind: "City festival", name: "Monsoon City",
      where: "Mumbai, August 2027",
      proves: "Three stages, three days, 27 acts and a map that walks you to the food. Loud on purpose, easy to use.",
    },
    {
      id: "celebration", href: "/events/celebration", kind: "60th birthday", name: "Sudha, Issue No. 60",
      where: "Alibaug, November 2027",
      proves: "A birthday invitation made as a one-off magazine. Guests leave a wish and see it pinned to the memory wall.",
    },
  ],
  questions: {
    title: "The night before, everyone texts your team.",
    answer: "Every one of these is answered on the site. Your team sends one link and gets on with the event.",
    unread: 47,
    reply: "It's all here, and it stays up to date:",
    replyLink: "aaravandmeera.in",
    items: [
      { q: "What do I wear to the haldi?", href: "/events/wedding#functions", from: "Wedding" },
      { q: "Is there a shuttle from the airport?", href: "/events/wedding#travel", from: "Wedding" },
      { q: "Which session is in which hall?", href: "/events/corporate#agenda", from: "Summit" },
      { q: "What if it rains?", href: "/events/festival#faq", from: "Festival" },
      { q: "Where do I park?", href: "/events/celebration#venue", from: "Birthday" },
      { q: "Can I bring the kids?", href: "/events/wedding#know", from: "Wedding" },
      { q: "When does my band play?", href: "/events/festival#schedule", from: "Festival" },
    ],
  },
  /** Pictures sit inside the sentence, after the words they belong to. */
  oneLink: [
    { text: "One link goes out as the invitation.", image: "/events/images/wedding/lake-dusk.jpg" },
    { text: "It collects every RSVP and every meal.", image: "/events/images/celebration/thali.jpg" },
    { text: "It tells guests what to wear,", image: "/events/images/wedding/safa.jpg" },
    { text: "where to stay and which gate to use.", image: "/events/images/wedding/jharokha.jpg" },
    { text: "On the day, it shows what's on next.", image: "/events/images/festival/stage-pink.jpg" },
    { text: "A week later, it's the photo album.", image: "/events/images/wedding/pheras.jpg" },
  ],
  whiteLabel: {
    title: "Your name on it.\nNot mine.",
    label: "Type your agency's name",
    fallback: "Your Agency",
    points: [
      { name: "You keep the client", text: "I work behind your team and speak to your client only if you ask me to." },
      { name: "No credit line", text: "No footer link, no watermark. It goes live on your domain or your client's." },
      { name: "Matched to the event", text: "I start from your decor deck, stationery or key visual, not from a template." },
      { name: "Little for your team to do", text: "You send a brief and assets. You get a link to review, one list of questions, and a finished site." },
    ],
  },
  process: {
    title: `From brief to live in about ${site.turnaround}`,
    steps: [
      { days: "Day 1", name: "Brief", you: "Send the event details, artwork and logos.", me: "One list of anything missing." },
      { days: "Days 2 to 3", name: "Direction", you: "Pick a direction with your client.", me: "The opening screen, designed for phone and desktop." },
      { days: "Days 4 to 8", name: "Build", you: "Nothing. Get on with the event.", me: "The whole site, on a private link that fills in as I work." },
      { days: "Day 9", name: "Revisions", you: "One round of comments.", me: "Changes made, names and dates checked again." },
      { days: "Day 10", name: "Launch", you: "Send guests the link.", me: "Live on your domain, with edits up to the event day." },
    ],
  },
  cta: {
    title: "Which event is next on your calendar?",
    body: "Send me the date, the city and a rough guest count. I'll reply with how I'd approach the site.",
  },
  note: "All four events, clients, people and venues are fictional and made to show the work.",
} as const;
