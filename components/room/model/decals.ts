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
  const rows: { x: number; y: number; h: number }[] = [];
  let bottom = GAP;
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
      // The lowest row it fits in without wasting much, or a new one.
      let row = rows.filter((r) => r.h >= h && r.h < h + 150 && r.x + w + GAP <= SIZE).sort((a, b) => a.h - b.h)[0];
      if (!row) {
        if (bottom + h > SIZE) throw new Error("The decal sheet is full");
        rows.push((row = { x: GAP, y: bottom, h: Math.ceil(h / 64) * 64 }));
        bottom += row.h + GAP;
      }
      const { x, y } = row;
      const region = { x, y, w, h };
      c.drawImage(own, x - 2, y - 2);
      stored.set(picture, region);
      row.x += w + GAP;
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
