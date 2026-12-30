import { useMemo } from "react";
import { BoxGeometry } from "three";
import { BOOKS, type Book } from "../curios";
import { decals, onSheet } from "./decals";
import { mat } from "./materials";

const DETAIL = 3400; // pixels per metre, enough to read a spine up close
const DEPTH = 0.13;

/** Paints a spine lying on its side, title first, then turns it upright. */
function spine(c: CanvasRenderingContext2D, w: number, h: number, book: Book) {
  c.fillStyle = book.cover;
  c.fillRect(0, 0, w, h);
  book.accents?.forEach(([from, to, color]) => {
    c.fillStyle = color;
    c.fillRect(0, h * from, w, h * (to - from));
  });
  // Worn, rounded edges
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, "rgba(0,0,0,.35)");
  g.addColorStop(0.18, "rgba(255,255,255,.12)");
  g.addColorStop(0.8, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,.35)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.translate(w / 2, h / 2);
  c.rotate(book.upwards ? -Math.PI / 2 : Math.PI / 2);
  c.textBaseline = "middle";
  for (const { text, at, size, color, font, line = 0 } of book.lettering) {
    // Squeezed if need be to stop short of whatever follows on the same line.
    const next = Math.min(1, ...book.lettering.filter((l) => l.at > at && Math.abs((l.line ?? 0) - line) < 0.3).map((l) => l.at));
    c.fillStyle = color;
    c.font = `${font} ${size * w}px ${book.face ?? "Georgia, serif"}`;
    c.fillText(text, (at - 0.5) * h, line * w, h * (next - at) * 0.94);
  }
}

function Volume({ book, x }: { book: Book; x: number }) {
  const { thickness: t, height: h, cover } = book;
  const geometry = useMemo(() => {
    const front = decals.add(Math.round(t * DETAIL), Math.round(h * DETAIL), (c, w, tall) => spine(c, w, tall, book));
    const sides = decals.add(8, 8, (c) => {
      c.fillStyle = cover;
      c.fillRect(-2, -2, 12, 12);
    });
    const pages = decals.add(40, 8, (c) => {
      c.fillStyle = "#e6dcc6";
      c.fillRect(-2, -2, 44, 12);
      c.fillStyle = "#cfc3a8";
      for (let i = 0; i < 40; i += 4) c.fillRect(i, -2, 1, 12);
    });
    // Box faces come in the order right, left, top, bottom, front, back.
    const g = new BoxGeometry(t, h, DEPTH);
    const uv = g.attributes.uv;
    const order = [sides, sides, pages, sides, front, sides];
    for (let face = 0; face < 6; face++) {
      const part = new BoxGeometry(t, h, DEPTH);
      onSheet(part, order[face]);
      for (let v = face * 4; v < face * 4 + 4; v++) uv.setXY(v, part.attributes.uv.getX(v), part.attributes.uv.getY(v));
    }
    return g;
  }, []);
  return (
    <group name={`part:book-${book.id}`} position={[x, 1.407 + h / 2, 0.1]}>
      <mesh geometry={geometry} material={mat.decals} />
    </group>
  );
}

export const Books = () => (
  <>
    {BOOKS.map((book) => (
      <Volume key={book.id} book={book} x={book.x} />
    ))}
  </>
);
