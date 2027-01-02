import type { Img, Meta } from "./types";

const img = (f: string, alt: string, focus?: string): Img => ({ src: `/events/images/celebration/${f}.jpg`, alt, focus });

export const celebration = {
  meta: {
    title: "Sudha, Issue No. 60. A birthday in Alibaug, 20 November 2027",
    description: "Sudha Deshmukh turns 60. An evening of food, records and family at the house in Alibaug. A concept demo.",
  } satisfies Meta,
  masthead: "Sudha",
  issue: "Issue No. 60",
  tagline: "One evening only",
  starts: "2027-11-20T17:30:00+05:30",
  ends: "2027-11-20T23:00:00+05:30",
  cover: {
    image: img("marigold-hand", "A hand with faded mehendi holding up a pale yellow marigold", "50% 70%"),
    lines: [
      { big: "Sixty!", small: "And she still beats everyone at rummy" },
      { big: "Exclusive", small: "The pav bhaji recipe (she said no)" },
    ],
    price: "Price: one good story",
  },
  invite: {
    title: "You're invited to our mother's sixtieth.",
    body: "Saturday, 20 November 2027, from 5:30 in the evening. Aangan, the house in Alibaug. Come hungry.",
  },
  contents: [
    { page: 4, label: "A letter from the editors", href: "#letter" },
    { page: 6, label: "Ten minutes with the cover star", href: "#interview" },
    { page: 10, label: "The evening, hour by hour", href: "#evening" },
    { page: 12, label: "Finding the house", href: "#venue" },
    { page: 14, label: "What to wear", href: "#wear" },
    { page: 16, label: "The memory wall", href: "#wall" },
    { page: 20, label: "Reply card", href: "#rsvp" },
  ],
  letter: {
    title: "Dear everyone who has ever eaten at our table,",
    paragraphs: [
      "Our mother has never been on the cover of anything. She has, however, taught maths to roughly four thousand children, raised two of her own, and once talked a traffic constable into helping her push the car.",
      "She doesn't want a party. She has said so several times, each time with more detail about what the party should not include. We have taken careful notes.",
      "So this is not a party. It's an evening at the house, with the people she likes, the records she keeps threatening to give away, and enough food to worry the neighbours. Please come.",
    ],
    signed: "Rohan & Isha",
    role: "Editors, children, unpaid staff",
    image: img("chai", "Chai poured into a clay-coloured cup beside a white teapot"),
    caption: "4 pm, every day, no exceptions.",
  },
  interview: {
    title: "Ten minutes with the cover star",
    intro: "She gave us ten minutes, between the plants and the pressure cooker.",
    quote: "I'm not getting older. I'm getting more specific.",
    items: [
      { q: "How does sixty feel?", a: "Like fifty-nine with better excuses." },
      { q: "Best thing you ever taught?", a: "Long division, to a boy who now runs a bank. He still sends me his tax questions." },
      { q: "A record you'd save from a fire?", a: "My father\u2019s natya sangeet one, with the scratch. I hum the scratch now." },
      { q: "And what do you want for your birthday?", a: "Everyone to sit down while the food is hot." },
    ],
    image: img("records", "A crate of old vinyl records, packed tight"),
  },
  evening: {
    title: "The evening",
    day: "20", month: "November", weekday: "Saturday",
    order: [
      { time: "5:30", name: "Chai on the verandah", text: "Kanda bhaji if it's cloudy. Kanda bhaji if it isn't." },
      { time: "6:10", name: "Sunset walk to the beach", text: "Seven minutes, slippers are fine." },
      { time: "7:00", name: "Lamps and a short aarti", text: "Sixty diyas. Every child lights one." },
      { time: "7:30", name: "Dinner, sitting down", text: "Aai's menu, cooked by people who aren't Aai. She'll be supervising." },
      { time: "9:00", name: "Side A, side B", text: "The record player comes out. Requests on a slip of paper." },
      { time: "10:30", name: "Cake, then coffee", text: "For those staying, and those who keep saying they're leaving." },
    ],
  },
  venue: {
    title: "Finding the house",
    image: img("beach", "A quiet palm-lined Konkan beach in late afternoon"),
    address: "Aangan, Mogra Lane, Nagaon, Alibaug",
    mapQuery: "Nagaon Beach, Alibaug",
    notes: [
      { name: "From Mumbai by sea", text: "Ferry from Gateway or the car ferry from Bhaucha Dhakka to Mandwa, then 40 minutes by road. We have a bus meeting the 2:15 and 3:15 boats." },
      { name: "By road", text: "About three hours from Mumbai or Pune. Turn left at the blue water tank. Maps will tell you right. Maps is wrong." },
      { name: "Parking", text: "Use the school ground opposite the house. It's free and lit, and Ganesh will wave you in. Please leave the lane clear for the neighbours." },
      { name: "Staying over", text: "We've kept twelve rooms nearby. Tell us on the reply card and we'll match you to one." },
    ],
  },
  wear: {
    title: "What to wear",
    body: "Something you can sit on a floor in. She'd love to see these three colours, and has asked for no black, \"because nobody has died\".",
    cloths: [
      { name: "Marigold", hex: "#d98e1f", border: "#7a2f1b" },
      { name: "Brick", hex: "#a8432a", border: "#e0b04c" },
      { name: "Neem", hex: "#626a36", border: "#e6d3a2" },
    ],
    note: "Flat shoes. There's a lawn, and it has opinions.",
  },
  wall: {
    title: "The memory wall",
    body: "Pin a wish or a story. We'll read them out after dinner, so keep it clean, Suresh kaka.",
    photos: [
      { ...img("idli", "Idlis and chutney on a banana leaf"), caption: "Sunday, 8 am sharp" },
      { ...img("thali-diyas", "A steel thali arranged with flower-shaped clay lamps"), caption: "Diwali, Isha's design" },
      { ...img("pav-bhaji", "A plate of butter-toasted pav around a bowl of bhaji"), caption: "The recipe stays secret" },
      { ...img("long-table", "A long table laid with flowers and glasses"), caption: "Rohan's wedding, table for 90" },
      { ...img("thali", "A steel thali with puris and three curries"), caption: "\"Just something small\"" },
    ],
    wishes: [
      { name: "Farida, next door", text: "Thirty years of borrowing sugar. I think I owe you a factory." },
      { name: "Batch of '98", text: "We can all still do the 17 times table. We can't all still touch our toes." },
      { name: "Suresh kaka", text: "I have prepared eleven minutes of material." },
    ],
  },
  rsvp: {
    title: "Reply card",
    body: "Please post by 1 November. No stamp needed.",
    yes: "Posted. Aai has been told, and she's already worrying about whether you eat enough.",
    no: "Posted. We'll save you some cake, or at least a photograph of it.",
  },
  colophon: "Printed once, for the people in it.",
  demoNote: "Concept demo. Sudha, her family, the house and its opinions are fictional. Anything you write stays in your browser.",
};
