import { CatmullRomCurve3, Vector3 } from "three";

type P = [number, number, number];

/** Where the gig bag hangs, and its half width at a few heights. */
export const GUITAR = { x: 1.1, z: 0.09, top: 1.98 };
const BAG = [[1.95, 0.06], [1.72, 0.075], [1.6, 0.115], [1.45, 0.145], [1.36, 0.16], [1.22, 0.2], [1.1, 0.16]];
const bagWidth = (y: number) => {
  const i = Math.max(1, BAG.findIndex(([h]) => y >= h));
  const [[y0, w0], [y1, w1]] = [BAG[i - 1], BAG[i]];
  return w0 + ((w1 - w0) * (y0 - y)) / (y0 - y1);
};

/** Three and a half turns round the bag, finishing behind it. */
const TURNS = 3.5;
const wrap: P[] = Array.from({ length: 57 }, (_, i) => {
  const t = i / 56;
  const y = 1.9 - t * 0.72;
  const a = t * TURNS * Math.PI * 2;
  return [
    GUITAR.x - Math.sin(a) * (bagWidth(y) + 0.02),
    y + Math.cos(a) * 0.035,
    GUITAR.z + Math.cos(a) * 0.072,
  ];
});

const over: P[] = [
  [-0.48, 2.4, 0.3], [-0.34, 2.24, 0.12], [-0.26, 2.52, 0.12], [0.2, 2.53, 0.16], [0.66, 2.52, 0.12],
  [0.84, 2.3, 0.08], [1.0, 2.2, 0.1], [1.08, 2.04, 0.15],
];
const desk: P[] = [
  [-0.47, 2.36, 0.33], [-0.44, 2.05, 0.3], [-0.46, 1.75, 0.2], [-0.5, 1.42, 0.25], [-0.7, 1.375, 0.25],
  [-0.95, 1.39, 0.25], [-1.18, 1.385, 0.27], [-1.262, 1.405, 0.42], [-1.262, 1.36, 0.59], [-1.268, 1.12, 0.615],
  [-1.262, 0.89, 0.57], [-1.25, 0.865, 0.4], [-1.24, 0.88, 0.24],
];

const curve = (points: P[]) => new CatmullRomCurve3(points.map((p) => new Vector3(...p)));

export const STRINGS = [
  { curve: curve(over), bulbs: 26 },
  { curve: curve(wrap), bulbs: 34 },
  { curve: curve(desk), bulbs: 36 },
];

export const BULBS = STRINGS.flatMap((s) => s.curve.getSpacedPoints(s.bulbs));
