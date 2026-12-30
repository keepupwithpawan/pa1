import { BOOKS, type Curio } from "./curios";
import { BOARD, SCREEN, WARDROBE_X } from "./layout";

type P = [number, number, number];

/** Places the camera can settle, besides the room itself and the page. */
export const CLOSE_UPS = {
  board: { eye: [-0.64, 1.12, 0.42] as P, look: [-1.286, 1.105, 0.4] as P, hint: "Everything pinned here can be picked up" },
  books: { eye: [-0.97, 1.525, 0.6] as P, look: [-0.99, 1.5, 0.1] as P, hint: "Pull a book off the shelf" },
  bedside: { eye: [0.6, 1.35, 0.92] as P, look: [1.5, 1.24, 0.19] as P, hint: "Try the lamp" },
  helmet: { eye: [1.14, 2.47, 1.3] as P, look: [1.57, 2.38, 0.86] as P, hint: "" },
  laptop: { eye: [-0.28, 1.0, 0.72] as P, look: [-0.318, 0.86, 0.17] as P, hint: "" },
};
export type CloseUp = keyof typeof CLOSE_UPS;
/** "page" is inside the monitor. */
export type View = "room" | "page" | CloseUp;

export type Action = "page" | "guitar" | "chair" | "fan" | "fairy" | "lamp" | "music" | { go: CloseUp } | { curio: string };

export interface Spot {
  at: P;
  size: P;
  action: Action;
  /** Only live in this view; the rest are live in the room. */
  in?: CloseUp;
}

const { x, y, z } = SCREEN.center;

/** Something on the wire board, placed by fractions across and down it. */
const pinned = (across: number, down: number, w: number, h: number, id: string): Spot => ({
  at: [WARDROBE_X + 0.03, BOARD.y + (0.5 - down) * BOARD.h, BOARD.z - (across - 0.5) * BOARD.w],
  size: [0.03, h, w],
  action: { curio: id },
  in: "board",
});

export const SPOTS: Spot[] = [
  { at: [x, y, z], size: [0.68, 0.4, 0.04], action: "page" },
  { at: [WARDROBE_X + 0.02, BOARD.y, BOARD.z], size: [0.05, 0.46, 0.38], action: { go: "board" } },
  { at: [-1.05, 1.505, 0.12], size: [0.42, 0.21, 0.2], action: { go: "books" } },
  { at: [-0.315, 0.85, 0.24], size: [0.36, 0.26, 0.28], action: { go: "laptop" } },
  { at: [1.58, 1.0, 0.22], size: [0.3, 0.32, 0.4], action: { go: "bedside" } },
  { at: [1.58, 1.65, 0.22], size: [0.3, 0.24, 0.4], action: { go: "bedside" } },
  { at: [1.6, 2.42, 0.86], size: [0.32, 0.3, 0.36], action: { go: "helmet" } },
  { at: [1.1, 1.5, 0.09], size: [0.44, 1, 0.18], action: "guitar" },
  { at: [-0.72, 0.65, 1.3], size: [0.6, 0.75, 0.6], action: "chair" },
  { at: [0.25, 2.42, 1.25], size: [1.2, 0.16, 1.2], action: "fan" },
  { at: [-1.22, 1.57, 0.4], size: [0.16, 0.26, 0.26], action: "music" },

  ...BOOKS.map((b): Spot => ({ at: [b.x, 1.407 + b.height / 2, 0.11], size: [b.thickness, b.height, 0.15], action: { curio: `book-${b.id}` }, in: "books" })),
  { at: [-1.175, 1.437, 0.205], size: [0.11, 0.055, 0.06], action: { curio: "pouch" }, in: "books" },
  { at: [-0.885, 1.47, 0.14], size: [0.066, 0.13, 0.03], action: { curio: "phones" }, in: "books" },
  { at: [-0.79, 1.48, 0.18], size: [0.06, 0.11, 0.04], action: { curio: "phones" }, in: "books" },

  pinned(0.14, 0.12, 0.06, 0.07, "flower-pink"),
  pinned(0.09, 0.91, 0.07, 0.06, "flower-purple"),
  pinned(0.23, 0.32, 0.04, 0.09, "dolls"),
  pinned(0.42, 0.31, 0.045, 0.09, "dolls"),
  pinned(0.55, 0.22, 0.03, 0.18, "keychain"),
  pinned(0.55, 0.33, 0.045, 0.08, "keychain"),
  pinned(0.33, 0.73, 0.03, 0.12, "highlighter"),
  pinned(0.76, 0.42, 0.06, 0.08, "photo-1"),
  pinned(0.95, 0.4, 0.05, 0.08, "photo-2"),
  pinned(0.95, 0.74, 0.06, 0.08, "photo-3"),
  pinned(0.67, 0.86, 0.06, 0.08, "photo-4"),

  { at: [1.575, 1.03, 0.1], size: [0.16, 0.33, 0.14], action: "lamp", in: "bedside" },
  { at: [1.585, 1.65, 0.1], size: [0.18, 0.21, 0.05], action: { curio: "mutt-book" }, in: "bedside" },
  { at: [1.58, 1.59, 0.27], size: [0.11, 0.1, 0.09], action: { curio: "mug" }, in: "bedside" },
  { at: [1.57, 0.905, 0.275], size: [0.17, 0.06, 0.21], action: { curio: "apple-in-china" }, in: "bedside" },
  { at: [1.1, 1.5, 0.09], size: [0.44, 1, 0.18], action: "guitar", in: "bedside" },
  { at: [1.6, 2.42, 0.86], size: [0.32, 0.3, 0.36], action: { curio: "helmet" }, in: "helmet" },
  { at: [-0.315, 0.85, 0.24], size: [0.36, 0.26, 0.28], action: { curio: "laptop" }, in: "laptop" },
];

/** What each find says. */
export const CURIOS: Record<string, Curio> = Object.fromEntries(
  [
    ...BOOKS.map((b) => ({ id: `book-${b.id}`, title: b.title, note: b.author })),
    { id: "pouch", title: "Leather pouch", note: "Soft enough to be a pillow for the books" },
    { id: "phones", title: "Retired phones", note: "Out of service, still on display" },
    { id: "flower-pink", title: "Pipe-cleaner flower", note: "Needs no water" },
    { id: "flower-purple", title: "Another pipe-cleaner flower", note: "The purple one" },
    { id: "dolls", title: "A tiny couple", note: "Dressed in matching purple" },
    { id: "keychain", title: "Naruto keychain", note: "Give it a swing" },
    { id: "highlighter", title: "Camlin highlighter", note: "For the important bits" },
    { id: "photo-1", title: "Polaroid", note: "Dressed in black" },
    { id: "photo-2", title: "Polaroid", note: "Four in one frame" },
    { id: "photo-3", title: "Polaroid", note: "Matching maroon" },
    { id: "photo-4", title: "Polaroid", note: "26/2/23" },
    { id: "mug", title: "Coffee mug", note: "In case it wasn't clear, it says Coffee" },
    { id: "apple-in-china", title: "Apple in China", note: "Patrick McGee" },
    { id: "mutt-book", title: "Gokarna Partagali Jevottam Mutt", note: "A picture book of our Mutt's traditions and lore" },
    { id: "helmet", title: "Steelbird Air 7 Wings", note: "Two wheels, one rule" },
    { id: "laptop", title: "“Your mind is for having ideas, not holding them”", note: "David Allen" },
  ].map((c) => [c.id, c]),
);
