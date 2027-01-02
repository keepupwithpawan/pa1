import type { Faq, Img, Meta, NavItem } from "./types";

export type StageId = "taxi" | "chhatri" | "local";
export type Act = { name: string; stage: StageId; start: string; end: string; blurb: string; /** 1 = headliner */ tier: 1 | 2 | 3 };
export type FoodZone = { name: string; text: string; price: string; image?: Img; tint: string };
export type ZoneId = "taxi" | "chhatri" | "local" | "food" | "gate" | "gate2" | "help" | "jetty";
/** walk = minutes on foot from Gate 1. */
export type MapZone = { id: ZoneId; name: string; tag: string; text: string; walk: number };
export type Tier = { id: string; name: string; price: string; per: string; perks: string[]; tint: string };

const img = (f: string, alt: string): Img => ({ src: `/events/images/festival/${f}.jpg`, alt });

export const festival = {
  meta: {
    title: "Monsoon City Festival, Mumbai, 6 to 8 August 2027",
    description: "Three days of music and street food in the rain at Tin Shed Docks, Mazgaon. Line-up, schedule, map and tickets. A concept demo.",
  } satisfies Meta,
  starts: "2027-08-06T15:00:00+05:30",
  dateLine: "6, 7, 8 August 2027",
  place: "Tin Shed Docks, Mazgaon, Mumbai",
  lead: "Three days of loud music and hot food in the wettest week of the year. Nobody is staying dry.",
  marathi: "चला भिजूया",
  marathiMeaning: "Let's get drenched",
  sticker: "bring an umbrella • lose an umbrella • ",
  nav: [
    { label: "Schedule", href: "#schedule" }, { label: "Food", href: "#food" }, { label: "Map", href: "#map" },
    { label: "Tickets", href: "#tickets" }, { label: "FAQ", href: "#faq" },
  ] satisfies NavItem[],
  stages: [
    { id: "taxi", name: "Kaali Peeli", note: "The big one" },
    { id: "chhatri", name: "Chhatri", note: "Under cover" },
    { id: "local", name: "Fast Local", note: "Inside a train shed" },
  ] as { id: StageId; name: string; note: string }[],
  days: [
    {
      id: "fri", label: "Friday", date: "6 Aug", acts: [
        { name: "Dadar Parallel", stage: "taxi", start: "16:00", end: "17:15", tier: 3, blurb: "Math rock about train platforms" },
        { name: "Kesar Sodium", stage: "taxi", start: "18:00", end: "19:30", tier: 2, blurb: "Synths the colour of streetlights" },
        { name: "Baarish Collective", stage: "taxi", start: "20:30", end: "22:15", tier: 1, blurb: "Eleven players, one very wet string section" },
        { name: "Mogra Motel", stage: "chhatri", start: "15:30", end: "16:45", tier: 3, blurb: "Dream pop for drives home" },
        { name: "Aaji Bass", stage: "chhatri", start: "17:15", end: "18:30", tier: 2, blurb: "Lullabies, subwoofers" },
        { name: "Paper Boat Racers", stage: "chhatri", start: "19:30", end: "20:45", tier: 3, blurb: "Folk for flooded lanes" },
        { name: "Signal Hill Sound", stage: "local", start: "17:00", end: "18:15", tier: 3, blurb: "Dub, horns, station announcements" },
        { name: "Tabla Ruckus", stage: "local", start: "19:00", end: "20:15", tier: 2, blurb: "Six tablas, no sitting" },
        { name: "DJ Extra Sev", stage: "local", start: "21:00", end: "22:45", tier: 2, blurb: "Crunchy house until last train" },
      ],
    },
    {
      id: "sat", label: "Saturday", date: "7 Aug", acts: [
        { name: "Gully Transistor", stage: "taxi", start: "15:30", end: "16:45", tier: 3, blurb: "Rap with a cricket commentary problem" },
        { name: "Night Ferry to Uran", stage: "taxi", start: "17:45", end: "19:15", tier: 2, blurb: "Slow, huge, salty" },
        { name: "Ammi's Synthesizer", stage: "taxi", start: "20:15", end: "22:15", tier: 1, blurb: "Qawwali meets a 1982 drum machine" },
        { name: "Two Plate Idli", stage: "chhatri", start: "16:00", end: "17:15", tier: 3, blurb: "Breakfast jazz, served late" },
        { name: "Leela & the Leaks", stage: "chhatri", start: "18:15", end: "19:30", tier: 2, blurb: "Garage rock with buckets on stage" },
        { name: "Chai Static", stage: "chhatri", start: "20:30", end: "21:45", tier: 3, blurb: "Ambient sets for tired feet" },
        { name: "Window Seat", stage: "local", start: "15:45", end: "17:00", tier: 3, blurb: "Songs written between Virar and Churchgate" },
        { name: "Brass Bappa", stage: "local", start: "18:00", end: "19:15", tier: 2, blurb: "Street brass, twelve strong" },
        { name: "Kohli & Daughters", stage: "local", start: "20:45", end: "22:45", tier: 2, blurb: "Fisherfolk songs remade for the floor" },
      ],
    },
    {
      id: "sun", label: "Sunday", date: "8 Aug", acts: [
        { name: "Puddle School Choir", stage: "taxi", start: "15:30", end: "16:30", tier: 3, blurb: "Sixty kids, gumboots compulsory" },
        { name: "Cutting Half", stage: "taxi", start: "17:30", end: "19:00", tier: 2, blurb: "Short songs, strong opinions" },
        { name: "The Long July", stage: "taxi", start: "20:00", end: "22:00", tier: 1, blurb: "The farewell set. Expect crying, blame the rain" },
        { name: "Jamun Mouth", stage: "chhatri", start: "16:00", end: "17:15", tier: 3, blurb: "Purple disco" },
        { name: "Sitar After Hours", stage: "chhatri", start: "18:00", end: "19:15", tier: 2, blurb: "Raga for people who stayed up" },
        { name: "Umbrella Repair Man", stage: "chhatri", start: "20:15", end: "21:30", tier: 3, blurb: "One man, many loops" },
        { name: "Third AC", stage: "local", start: "16:30", end: "17:45", tier: 3, blurb: "Cold wave, warm blankets" },
        { name: "Bombil Disco", stage: "local", start: "18:45", end: "20:00", tier: 2, blurb: "Konkani edits at high speed" },
        { name: "Selector Mausi", stage: "local", start: "20:45", end: "22:45", tier: 2, blurb: "Your aunt's records, properly loud" },
      ],
    },
  ] as { id: string; label: string; date: string; acts: Act[] }[],
  grid: { from: 15, to: 23 },
  food: {
    title: "Eat standing up",
    body: "Forty stalls in four lanes. Everything is under ₹250 and nothing needs a fork.",
    zones: [
      { name: "Bhel University", text: "Nine kinds of bhel. Professors on duty until 10.", price: "from ₹80", image: img("bhel", "A vendor mixing bhel on a wide steel tray"), tint: "#ffc914" },
      { name: "Misal Mile", text: "Kolhapuri, Puneri and the one that made our producer cry.", price: "from ₹120", image: img("misal", "A bowl of misal topped with farsan"), tint: "#ff4d8d" },
      { name: "Paani Puri Arena", text: "Eat against the clock. The record is 41 in two minutes.", price: "₹100 a round", image: img("puri", "Steel bowls piled with crisp puris"), tint: "#00b074" },
      { name: "Chana Chowk", text: "Striped mountains of sprouts, corn and peanuts with lime.", price: "from ₹60", image: img("chana", "A cart striped with colourful chana and sprouts"), tint: "#ffc914" },
    ] satisfies FoodZone[],
  },
  map: {
    title: "Find your way",
    body: "Tap a place and the umbrella will take you there. Gate to jetty is a six-minute walk, or nine with a plate in your hand.",
    zones: [
      { id: "gate", name: "Gate 1", tag: "Start here", text: "Nearest to Dockyard Road station, a 7-minute walk. Lockers and the poncho swap are just inside.", walk: 0 },
      { id: "gate2", name: "Gate 2", tag: "Taxis home", text: "The taxi queue and the drop-off point. Quickest way out after the last set.", walk: 2 },
      { id: "help", name: "First aid", tag: "Quiet tent", text: "Medics, drinking water, dry towels and somewhere to sit down.", walk: 1 },
      { id: "chhatri", name: "Chhatri", tag: "Covered stage", text: "A roof of 2,000 umbrellas. The driest place on site, which isn't saying much.", walk: 2 },
      { id: "food", name: "Khau Galli", tag: "Forty stalls", text: "All the food, in four covered lanes. It sits in the middle, so you'll pass it anyway.", walk: 3 },
      { id: "local", name: "Fast Local", tag: "Train shed stage", text: "Inside the old train shed. Loudest after 9 pm.", walk: 4 },
      { id: "taxi", name: "Kaali Peeli", tag: "Main stage", text: "Open air, with the biggest sound on site. Puddles guaranteed at the front.", walk: 5 },
      { id: "jetty", name: "Ferry jetty", tag: "To Gateway", text: "Boats to and from Gateway every 30 minutes until 11 pm.", walk: 6 },
    ] satisfies MapZone[],
  },
  tickets: {
    title: "Pick your soaking",
    tiers: [
      { id: "day", name: "One day", price: "₹1,499", per: "per person", perks: ["Any one day", "All three stages", "Free poncho, slightly too big"], tint: "#fff8e6" },
      { id: "three", name: "All three", price: "₹3,299", per: "per person", perks: ["Friday to Sunday", "Locker for the weekend", "Re-entry, for dry socks"], tint: "#ff4d8d" },
      { id: "gang", name: "Chhatri gang", price: "₹11,999", per: "for four people", perks: ["Three days for four", "One enormous umbrella", "₹500 food credit each"], tint: "#00b074" },
      { id: "deck", name: "Dry deck", price: "₹6,499", per: "per person", perks: ["Three days, covered deck", "Real plates, real toilets", "We won't tell anyone"], tint: "#b9c6ff" },
    ] satisfies Tier[],
  },
  faqs: [
    { q: "What if it rains?", a: "It will. Stages are covered, power is raised off the ground and the show goes on. We stop only for lightning or an IMD red alert, and your ticket then rolls over to the next day or is refunded." },
    { q: "What should I wear?", a: "Clothes that dry fast and shoes you don't love. Gumboots can be rented at Gate 1 for ₹150." },
    { q: "Can I bring an umbrella?", a: "Yes, a folding one. Big umbrellas block views, so they check in free at Gate 1 and come out for the Sunday umbrella dance." },
    { q: "How do I get home?", a: "Dockyard Road station is a 7-minute walk, and we've asked for late trains at 11:40 pm and 12:20 am. Taxis queue at Gate 2." },
    { q: "Is there an age limit?", a: "All ages until 8 pm. After that it's 18+, except on the Chhatri stage, which stays family-friendly." },
    { q: "Is it wheelchair accessible?", a: "Yes. There's raised decking between every stage, viewing platforms at two of them, and a companion ticket is free." },
  ] satisfies Faq[],
  gallery: {
    title: "Last year was wet",
    images: [
      { ...img("gateway-rain", "The Gateway of India reflected in a huge puddle"), tint: "#8fa4ff", caption: "Saturday, 7 am. The city rehearsing." },
      { ...img("stage-pink", "Crowd in front of a pink and blue stage"), tint: "#ff7fac", caption: "First chorus, first downpour." },
      { ...img("bmc-rain", "A rain-soaked street in front of a grand Mumbai building"), tint: "#ffc914", caption: "The walk from the station." },
      { ...img("hands", "Hands raised against stage lights, one pair making a heart"), tint: "#ff7fac", caption: "Somebody's favourite song." },
      { ...img("stage-colour", "Confetti and coloured beams above a festival crowd"), tint: "#3fd6a0", caption: "Sunday, last ten minutes." },
      { ...img("marine-drive", "Sunset over the tetrapods on the Mumbai seafront"), tint: "#ffc914", caption: "The one dry hour." },
    ],
  },
  signup: {
    title: "Get the rain alert",
    body: "Set times, weather calls and the secret Sunday act. Three messages, then silence.",
    doneTitle: "You're on the list",
    doneBody: "We'd send your confirmation now if this were real. Start looking for your umbrella.",
  },
  demoNote: "Concept demo. The festival, acts, stalls and venue are fictional and no tickets are on sale. Your details stay in your browser.",
};
