import { CanvasTexture, SRGBColorSpace, type BufferGeometry } from "three";

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
interface Region {
  x: number;
  y: number;
  w: number;
  h: number;
}

const SIZE = 2048;
const GAP = 6;
const STRIP = 8;

/**
 * Every bit of lettering and every small picture in the room shares one image,
 * so all of them together cost a single draw.
 */
function createSheet() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const c = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  // How far down each strip of the sheet is taken.
  const filled = new Array<number>(SIZE / STRIP).fill(0);
  const stored = new Map<string, Region>();
  return {
    texture,
    add(w: number, h: number, draw: Draw): Region {
      const own = document.createElement("canvas");
      own.width = w + 4;
      own.height = h + 4;
      const o = own.getContext("2d")!;
      o.translate(2, 2);
      draw(o, w, h);
      // React calls this twice in development; the same picture is stored once.
      const picture = own.toDataURL();
      const known = stored.get(picture);
      if (known) return known;
      // Slid along to wherever it can sit highest.
      const strips = Math.ceil((w + GAP) / STRIP);
      let [first, y] = [0, Infinity];
      for (let i = 0; i + strips <= filled.length; i++) {
        const top = Math.max(...filled.slice(i, i + strips));
        if (top < y) [first, y] = [i, top];
      }
      if (y + h + GAP > SIZE) throw new Error("The decal sheet is full");
      filled.fill(y + h + GAP, first, first + strips);
      const x = first * STRIP + GAP / 2;
      y += GAP / 2;
      const region = { x, y, w, h };
      c.drawImage(own, x - 2, y - 2);
      stored.set(picture, region);
      texture.needsUpdate = true;
      return region;
    },
  };
}

export const decals = createSheet();

/** Points a geometry's 0 to 1 texture coordinates at one picture on the sheet. */
export function onSheet<T extends BufferGeometry>(geometry: T, { x, y, w, h }: Region) {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, (x + uv.getX(i) * w) / SIZE, 1 - (y + (1 - uv.getY(i)) * h) / SIZE);
  return geometry;
}
