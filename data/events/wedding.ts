import type { Faq, Img, Meta, NavItem } from "./types";

export type WeddingFunction = {
  id: string; name: string; start: string; end: string; venue: string; note: string;
  dress: string; swatches: { name: string; hex: string }[]; image: Img;
  /** Background, text and highlight while this function is on screen. */
  scene: { bg: string; fg: string; hi: string };
};
export type Stay = { name: string; where: string; rate: string; body: string; code: string };

const img = (f: string, alt: string, focus?: string): Img => ({ src: `/events/images/wedding/${f}.jpg`, alt, focus });

export const wedding = {
  meta: {
    title: "Aarav & Meera, Udaipur, 10 to 12 December 2027",
    description: "Three days by Lake Pichola. Functions, travel, where to stay and RSVP for the wedding of Aarav and Meera. A concept demo.",
  } satisfies Meta,
  couple: { one: "Aarav", two: "Meera", monogram: "A & M", devanagari: "आरव और मीरा" },
  starts: "2027-12-10T15:00:00+05:30",
  dateLine: "10, 11 & 12 December 2027",
  placeLine: "Lake Pichola, Udaipur",
  nav: [
    { label: "Our story", href: "#story" }, { label: "Functions", href: "#functions" },
    { label: "Travel", href: "#travel" }, { label: "Stay", href: "#stay" }, { label: "Good to know", href: "#know" },
  ] satisfies NavItem[],
  heroImage: img("lake-gold", "A white palace on an island in Lake Pichola at sunset", "62% 50%"),
  invitation: {
    blessing: "शुभ विवाह",
    hosts: "Kavita and Rajendra Rathore, with Sunita and Anil Mehrotra,",
    body: "ask for the pleasure of your company, and your dancing, as their children marry beside the lake where they first argued about the right way to eat a kachori.",
    close: "Your blessings are the only gift we need.",
  },
  story: {
    title: "Seven years, two cities and one very patient dog",
    items: [
      { year: "2020", title: "The wrong umbrella", text: "Aarav left a Bandra café with Meera's umbrella. He returned it the next day, with an apology and two coffees." },
      { year: "2022", title: "Long distance", text: "Meera moved to Jaipur to restore old havelis. Aarav learnt the timetable of every night train on the line." },
      { year: "2024", title: "Biscuit arrives", text: "A street puppy followed them home from Hathi Pol. He has his own side of the sofa and will attend the haldi.", },
      { year: "2026", title: "The question", text: "On a boat at dusk, mid-sentence. She said yes before he had found the ring in his pocket." },
    ],
    image: img("rings", "The couple exchanging rings in rose and ivory"),
  },
  functionsIntro: {
    title: "Five functions, three days",
    body: "Come to all of them or only the ones you can manage. The colours are suggestions. Comfortable shoes are not: most of this happens on lawns and old stone.",
  },
  days: [
    { label: "Friday", date: "10 December", functions: ["mehendi", "sangeet"] },
    { label: "Saturday", date: "11 December", functions: ["haldi", "wedding"] },
    { label: "Sunday", date: "12 December", functions: ["reception"] },
  ],
  functions: [
    {
      id: "mehendi", name: "Mehendi", start: "2027-12-10T15:00:00+05:30", end: "2027-12-10T18:00:00+05:30",
      venue: "Neem Courtyard, Amar Jal Mahal", note: "Six artists, a chaat counter and a folk trio. Arrive early if you want both hands done.",
      dress: "Greens, prints, sleeves that roll up",
      swatches: [{ name: "Neem", hex: "#4f6b3a" }, { name: "Pista", hex: "#b9c78d" }, { name: "Henna", hex: "#7a4a23" }],
      image: img("mehendi", "Two palms covered in dark mehendi"),
      scene: { bg: "#455f34", fg: "#f6f1e4", hi: "#dfe3a6" },
    },
    {
      id: "sangeet", name: "Sangeet", start: "2027-12-10T19:30:00+05:30", end: "2027-12-10T23:30:00+05:30",
      venue: "Lakeside Terrace, Amar Jal Mahal", note: "Both families have been rehearsing. Only one of them admits it. Dinner from 9 pm.",
      dress: "Jewel tones you can dance in",
      swatches: [{ name: "Jamun", hex: "#4a2148" }, { name: "Peacock", hex: "#0f5a63" }, { name: "Old gold", hex: "#b98a3c" }],
      image: img("lights", "Hundreds of strings of lights meeting at a centre pole"),
      scene: { bg: "#33143a", fg: "#f8ecdf", hi: "#f0b755" },
    },
    {
      id: "haldi", name: "Haldi", start: "2027-12-11T10:00:00+05:30", end: "2027-12-11T12:30:00+05:30",
      venue: "East Lawn, Amar Jal Mahal", note: "Turmeric will travel. We have spare kurtas, towels and a strict no-white-sofas policy.",
      dress: "Yellow, and nothing you love too much",
      swatches: [{ name: "Haldi", hex: "#e3a51e" }, { name: "Genda", hex: "#d9701c" }, { name: "Malai", hex: "#f2e6c6" }],
      image: img("haldi", "Hands mixing turmeric paste with rose petals in a steel bowl"),
      scene: { bg: "#efb02c", fg: "#2e1a05", hi: "#7d2f06" },
    },
    {
      id: "wedding", name: "The wedding", start: "2027-12-11T16:30:00+05:30", end: "2027-12-11T22:00:00+05:30",
      venue: "Gangaur Steps and Mandap Court", note: "The baraat leaves the ghat at 4:30 pm. Varmala at sunset, pheras at 7 pm, dinner straight after.",
      dress: "Traditional. Reds are welcome, safas are provided",
      swatches: [{ name: "Sindoor", hex: "#9e2b21" }, { name: "Gulaab", hex: "#d98b86" }, { name: "Ivory", hex: "#f4ead4" }],
      image: img("pheras", "Hands holding a coconut wrapped in thread during a ceremony"),
      scene: { bg: "#8a2119", fg: "#fdf0de", hi: "#f7c766" },
    },
    {
      id: "reception", name: "Reception", start: "2027-12-12T19:00:00+05:30", end: "2027-12-12T23:00:00+05:30",
      venue: "Durbar Hall, Amar Jal Mahal", note: "Short speeches, long dinner. The string quartet takes requests, within reason.",
      dress: "Formal. Saris, bandhgalas, black tie",
      swatches: [{ name: "Midnight", hex: "#172540" }, { name: "Bottle green", hex: "#14352b" }, { name: "Silver", hex: "#b8bcc0" }],
      image: img("palace-night", "A palace façade lit gold at night"),
      scene: { bg: "#131e38", fg: "#eef0f2", hi: "#b6c7de" },
    },
  ] satisfies WeddingFunction[],
  travel: {
    title: "Getting to the lake",
    image: img("city-palace", "The Udaipur waterfront seen from a boat on Lake Pichola"),
    venue: "Amar Jal Mahal, Lake Pichola, Udaipur",
    mapQuery: "Lake Pichola, Udaipur",
    modes: [
      { by: "By air", text: "Fly to Udaipur (UDR), about 45 minutes from the lake by road. Mumbai and Delhi have direct flights daily." },
      { by: "By train", text: "Udaipur City station is 15 minutes away. Overnight trains run from Jaipur, Delhi and Mumbai." },
      { by: "By road", text: "Around five hours from Ahmedabad and seven from Jaipur. Parking is at Gate 2, with a buggy to the steps." },
    ],
    shuttles: [
      { when: "Fri 10 Dec", times: "9 am, 11 am, 1 pm, 4 pm", route: "Airport to all three hotels" },
      { when: "Every evening", times: "From 30 minutes before each function", route: "Hotels to the venue, and back until 1 am" },
      { when: "Mon 13 Dec", times: "7 am, 10 am, 1 pm", route: "Hotels to the airport" },
    ],
    contact: "Lost, late or stuck at arrivals? Call Dev, who is looking after travel, on 00000 00000.",
  },
  stays: {
    title: "Where to stay",
    body: "We're holding rooms at three places until 31 October 2027. Mention the code when you book.",
    items: [
      { name: "Amar Jal Mahal", where: "At the venue", rate: "From ₹18,500 a night", body: "Lake-facing rooms in the old zenana wing. Best for grandparents and anyone who hates a commute.", code: "AM-LAKE" },
      { name: "Haveli Kesar Bagh", where: "8 minutes by shuttle", rate: "From ₹9,200 a night", body: "Twenty-two rooms around a courtyard, and a rooftop where the cousins will inevitably end up.", code: "AM-KESAR" },
      { name: "The Aravalli House", where: "12 minutes by shuttle", rate: "From ₹5,400 a night", body: "Simple, quiet, with a pool and family rooms that sleep four.", code: "AM-HILLS" },
    ] satisfies Stay[],
  },
  know: {
    title: "Good to know",
    faqs: [
      { q: "Can I bring the children?", a: "Please do. There's a play tent with two minders at the sangeet and the wedding, and a children's dinner at 7 pm." },
      { q: "How cold does it get?", a: "Days are around 25°C. After sunset by the water it drops to about 10°C, so bring a shawl. We'll have a basket of extras." },
      { q: "Will there be Jain and vegan food?", a: "Yes, at every function, from separate counters. Tell us in your RSVP and the kitchen will plan for you." },
      { q: "May we take photographs?", a: "Yes, except during the pheras. Our photographers will share everything here within a week." },
      { q: "Can I send a gift?", a: "We'd rather have you. If you'd like to give something, we're supporting a stepwell restoration trust near Udaipur." },
      { q: "Are the steps difficult?", a: "There are 22 steps at the ghat and a ramp at Gate 2. Tell us in the message box and someone will meet you with a wheelchair." },
    ] satisfies Faq[],
    words: [
      { word: "Baraat", means: "The groom's procession. There's a horse, a brass band and no dignity." },
      { word: "Varmala", means: "The couple exchange garlands. Expect the friends to cheat." },
      { word: "Pheras", means: "Seven circles around the fire, and the heart of the ceremony." },
      { word: "Vidaai", means: "The farewell. Bring tissues, even if you're sure you won't need them." },
    ],
  },
  gallery: {
    title: "Udaipur, so far",
    body: "From our planning trips. The wedding album will appear here after the twelfth.",
    images: [
      img("jharokha", "A painted jharokha window on a palace wall"),
      img("birds", "Birds rising over a lakeside terrace at dawn"),
      img("safa", "A peach safa dressed with pearls and a brooch"),
      img("corridor", "A palace corridor with a row of cusped arches"),
      img("marigolds", "A bed of orange marigolds"),
      img("lake-dusk", "An island palace on the lake under a violet sky"),
      img("bangles", "Stacks of red and gold bangles against embroidery"),
    ],
  },
  rsvp: {
    title: "Will you join us?",
    body: "Please reply by 15 October 2027, so we can hold your room and your seat.",
    meals: ["Vegetarian", "Jain", "Non-vegetarian", "Vegan"],
    maxGuests: 6,
    yes: { title: "See you by the lake", body: "We've saved your place. You can change your reply here until 15 October." },
    no: { title: "We'll miss you", body: "Thank you for telling us. We'll raise a glass in your direction at the sangeet." },
  },
  footer: "Made with love, and eleven spreadsheets.",
  demoNote: "Concept demo. The couple, families, venue and hotels are fictional. Replies stay in your browser.",
};
