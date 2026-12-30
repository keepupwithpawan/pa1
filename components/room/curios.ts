/** Things worth a closer look. Edit the words here; they never touch the 3D files. */

export interface Lettering {
  text: string;
  /** Start of the text along the spine, 0 to 1. */
  at: number;
  /** Letter height as a share of the spine's width. */
  size: number;
  color: string;
  font: string;
  /** Offset across the spine, as a share of its width. */
  line?: number;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  cover: string;
  thickness: number;
  height: number;
  /** Bands of colour: from, to, colour. */
  accents?: [number, number, string][];
  lettering: Lettering[];
  face?: string;
  upwards?: boolean;
  /** Centre along the shelf. Filled in below. */
  x: number;
}

const SANS = "Helvetica, Arial, sans-serif";
const shelf: Omit<Book, "x">[] = [
  {
    id: "fresh-fruits", title: "Fresh Fruits", author: "Shoichi Aoki", cover: "#c9a5bd", thickness: 0.019, height: 0.2, face: SANS,
    accents: [[0, 0.3, "#b9a3c4"], [0.3, 0.62, "#8fb9c4"], [0.62, 1, "#a9cfa6"]],
    lettering: [{ text: "FRESH FRUITS", at: 0.16, size: 0.78, color: "#ef8fa6", font: "800" }],
  },
  {
    id: "m-r-pai", title: "Legend of M. R. Pai", author: "", cover: "#1f5a3a", thickness: 0.02, height: 0.206,
    lettering: [
      { text: "THE LEGEND OF", at: 0.04, size: 0.36, color: "#e8dfae", font: "700" },
      { text: "M. R. PAI", at: 0.45, size: 0.42, color: "#e2c65e", font: "700" },
    ],
  },
  {
    id: "november-9", title: "November 9", author: "Colleen Hoover", cover: "#5d8fd0", thickness: 0.021, height: 0.2, face: SANS,
    accents: [[0, 0.14, "#d8463f"], [0.14, 0.2, "#8d6db4"]],
    lettering: [
      { text: "NOVEMBER 9", at: 0.12, size: 0.6, color: "#ffffff", font: "800" },
      { text: "COLLEEN HOOVER", at: 0.56, size: 0.46, color: "#dcecff", font: "600" },
    ],
  },
  {
    id: "industrial-design", title: "Industrial Design", author: "John Heskett", cover: "#121214", thickness: 0.018, height: 0.197,
    accents: [[0.02, 0.07, "#7b1f24"]],
    lettering: [
      { text: "INDUSTRIAL DESIGN", at: 0.11, size: 0.68, color: "#ffffff", font: "700" },
      { text: "JOHN HESKETT", at: 0.74, size: 0.46, color: "#e6e6e6", font: "400" },
    ],
  },
  {
    id: "daily-stoic", title: "The Daily Stoic", author: "Ryan Holiday & Stephen Hanselman", cover: "#efeadc", thickness: 0.03, height: 0.2, face: SANS,
    accents: [[0.63, 0.66, "#a9845a"]],
    lettering: [
      { text: "THE DAILY STOIC", at: 0.14, size: 0.38, color: "#55504a", font: "500" },
      { text: "RYAN HOLIDAY", at: 0.69, size: 0.25, color: "#55504a", font: "500", line: -0.16 },
      { text: "STEPHEN HANSELMAN", at: 0.69, size: 0.17, color: "#77716a", font: "500", line: 0.18 },
    ],
  },
  {
    id: "do-epic-shit", title: "Do Epic Shit", author: "Ankur Warikoo", cover: "#f6e414", thickness: 0.022, height: 0.177, face: SANS,
    lettering: [
      { text: "DO EPIC SHIT", at: 0.05, size: 0.56, color: "#1a1a1a", font: "800" },
      { text: "Ankur Warikoo", at: 0.5, size: 0.46, color: "#3a9a9c", font: "600" },
      { text: "✹", at: 0.87, size: 0.6, color: "#d9372f", font: "400" },
    ],
  },
  {
    id: "psychology-of-money", title: "The Psychology of Money", author: "Morgan Housel", cover: "#f3f0ea", thickness: 0.018, height: 0.183,
    lettering: [
      { text: "The Psychology of Money", at: 0.03, size: 0.42, color: "#222222", font: "italic 500" },
      { text: "MORGAN HOUSEL", at: 0.44, size: 0.58, color: "#111111", font: "800" },
      { text: "◉", at: 0.82, size: 0.7, color: "#222222", font: "400" },
    ],
  },
  {
    id: "mahabharata", title: "The Illustrated Mahabharata", author: "DK", cover: "#6d1a34", thickness: 0.019, height: 0.177,
    lettering: [
      { text: "The Illustrated Mahabharata", at: 0.08, size: 0.56, color: "#f3e6da", font: "700" },
      { text: "✦", at: 0.88, size: 0.6, color: "#f3e6da", font: "400" },
    ],
  },
  {
    id: "goa", title: "Goa, Indien", author: "DuMont Reise-Taschenbuch", cover: "#ece7dc", thickness: 0.018, height: 0.177, face: SANS, upwards: true,
    lettering: [
      { text: "DUMONT", at: 0.12, size: 0.68, color: "#2c2c2c", font: "800" },
      { text: "GOA · INDIEN", at: 0.47, size: 0.62, color: "#6aa9c9", font: "600" },
    ],
  },
  {
    id: "feast-for-crows", title: "A Feast for Crows", author: "George R. R. Martin", cover: "#8a2f28", thickness: 0.052, height: 0.178,
    lettering: [
      { text: "GEORGE R.R.", at: 0.04, size: 0.24, color: "#f4e9da", font: "500", line: -0.2 },
      { text: "MARTIN", at: 0.04, size: 0.36, color: "#f4e9da", font: "500", line: 0.15 },
      { text: "🏆", at: 0.37, size: 0.34, color: "#d9a441", font: "400" },
      { text: "A FEAST FOR", at: 0.54, size: 0.24, color: "#f4e9da", font: "500", line: -0.2 },
      { text: "CROWS", at: 0.6, size: 0.36, color: "#f4e9da", font: "500", line: 0.15 },
    ],
  },
];

let edge = -1.235;
export const BOOKS: Book[] = shelf.map((book) => {
  const x = edge + book.thickness / 2;
  edge += book.thickness + 0.0015;
  return { ...book, x };
});

export interface Curio {
  id: string;
  title: string;
  note?: string;
}
