// How the room is framed when it opens. Kept free of three.js, so the loader can
// put its lights in the right place before the room's code has arrived.

type P = readonly [number, number, number];

const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
/** From `portrait` on tall phones to `landscape` on ordinary windows. */
const between = (aspect: number, portrait: number, landscape: number) =>
  portrait + (landscape - portrait) * clamp(aspect - 0.5, 0, 1);

/** Tall phones need a wider lens to fit the room in. */
export const lens = (aspect: number) => between(aspect, 74, 50);

/** Narrow windows can't fit the whole room, so they favour the desk. */
export const lookAt = (aspect: number): P => [between(aspect, -0.5, -0.08), 1.3, 0.7];

export const ANGLE = { yaw: 0.17, pitch: 0.05, radius: 3.05 };

export const eyeFrom = (look: P, yaw: number, pitch: number, radius: number): P => [
  clamp(look[0] + Math.sin(yaw) * Math.cos(pitch) * radius, -0.8, 1.15),
  look[1] + Math.sin(pitch) * radius,
  look[2] + Math.cos(yaw) * Math.cos(pitch) * radius,
];

/** Where a point in the room lands in a window, and how many pixels a metre is there. */
export function projector(width: number, height: number) {
  const aspect = width / height;
  const look = lookAt(aspect);
  const eye = eyeFrom(look, ANGLE.yaw, ANGLE.pitch, ANGLE.radius);
  const [fx, fy, fz] = look.map((v, i) => (v - eye[i]) / ANGLE.radius);
  const flat = Math.hypot(fx, fz);
  const right = [-fz / flat, 0, fx / flat];
  const up = [-right[2] * fy, right[2] * fx - right[0] * fz, right[0] * fy];
  const focal = height / 2 / Math.tan((lens(aspect) * Math.PI) / 360);
  return (point: P) => {
    const d = point.map((v, i) => v - eye[i]);
    const dot = (a: number[]) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2];
    const metre = focal / dot([fx, fy, fz]);
    return { x: width / 2 + dot(right) * metre, y: height / 2 - dot(up) * metre, metre };
  };
}
