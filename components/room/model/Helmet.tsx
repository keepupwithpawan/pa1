import { useMemo, type ReactNode } from "react";
import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Matrix4, Quaternion, TubeGeometry, Vector2, Vector3, type Curve, SplineCurve } from "three";
import { mat } from "./materials";
import { Box, Decal } from "./parts";

/*
 * Steelbird Air 7 Wings SBA-20 in gloss black, traced from a side-on photo.
 * Everything is drawn in that side view, as metres forward and up from the middle
 * of the shell, then wrapped round it.
 */
type P = [forward: number, up: number];

const PROFILE: P[] = [
  [0.139, -0.065], [0.13, -0.013], [0.115, 0.048], [0.102, 0.074], [0.069, 0.106], [0.03, 0.126], [-0.009, 0.131],
  [-0.052, 0.1215], [-0.09, 0.098], [-0.117, 0.066], [-0.128, 0.025], [-0.123, -0.02], [-0.119, -0.06], [-0.1, -0.075],
  [-0.03, -0.085], [0.026, -0.096], [0.065, -0.112], [0.09, -0.13], [0.122, -0.131], [0.137, -0.1],
];
const HALF_WIDTH = 0.124;
/** Above 1 is boxier, below is more pointed. */
const FULLNESS = 0.46;

const outline = new SplineCurve([...PROFILE, PROFILE[0]].map((p) => new Vector2(...p))).getPoints(400);
/** How far the outline is from the middle, in a given direction. */
const reach = (() => {
  const known = outline.map((p) => [Math.atan2(p.y, p.x), p.length()]).sort((a, b) => a[0] - b[0]);
  return (angle: number) => {
    let i = known.findIndex(([a]) => a >= angle);
    if (i < 0) i = 0;
    const [a1, r1] = known[i];
    const [a0, r0] = known[(i + known.length - 1) % known.length];
    const gap = a1 - a0;
    return gap > 0 ? r0 + ((r1 - r0) * (angle - a0)) / gap : r1;
  };
})();

/** A point in the side view, moved out sideways until it lies on the shell. */
function wrap(forward: number, up: number, side: 1 | -1, lift = 0) {
  const inward = Math.min(1, Math.hypot(forward, up) / reach(Math.atan2(up, forward)));
  const turn = Math.acos(inward ** (1 / FULLNESS));
  const grow = 1 + lift / 0.125;
  return new Vector3(side * HALF_WIDTH * Math.sin(turn) * grow, up * grow, forward * grow);
}

function sheet(rows: number, cols: number, at: (row: number, col: number) => Vector3, flip = false) {
  const position: number[] = [];
  const index: number[] = [];
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c <= cols; c++) {
      position.push(...at(r / rows, c / cols).toArray());
      if (r === rows || c === cols) continue;
      const a = r * (cols + 1) + c;
      const [b, d] = flip ? [a + cols + 1, a + 1] : [a + 1, a + cols + 1];
      index.push(a, b, d, a + cols + 2, d, b);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new Float32BufferAttribute(new Float32Array((position.length / 3) * 2), 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

const shell = () =>
  sheet(72, 28, (r, c) => {
    const angle = Math.PI - r * Math.PI * 2;
    const turn = (c - 0.5) * Math.PI;
    const inward = Math.cos(turn) ** FULLNESS * reach(angle);
    return new Vector3(HALF_WIDTH * Math.sin(turn), Math.sin(angle) * inward, Math.cos(angle) * inward);
  }, true);

const TOP = new SplineCurve([[0.103, 0.073], [0.07, 0.077], [-0.013, 0.083], [-0.04, 0.076], [-0.051, 0.055]].map(([x, y]) => new Vector2(x, y)));
const BOTTOM = new SplineCurve([[0.139, -0.067], [0.074, -0.035], [0.013, -0.013], [-0.03, 0.009], [-0.051, 0.055]].map(([x, y]) => new Vector2(x, y)));

/** One half of the visor: from the middle of the face back past the temple. */
const visor = (side: 1 | -1) =>
  sheet(
    14,
    26,
    (r, c) => {
      // Finer steps at the front, where it curves most.
      const t = c * c * (1.6 - 0.6 * c);
      const p = BOTTOM.getPoint(t).lerp(TOP.getPoint(t), r);
      // The front edge follows the outline.
      const angle = Math.atan2(p.y, p.x);
      p.multiplyScalar(1 + (reach(angle) / p.length() - 1) * (1 - t) ** 3);
      const at = wrap(p.x, p.y, side, 0.002);
      if (c === 0) at.x = 0;
      return at;
    },
    side < 0,
  );

const line = (points: P[], side: 1 | -1, lift: number) =>
  new CatmullRomCurve3(points.map(([f, u]) => wrap(f, u, side, lift))) as Curve<Vector3>;

/** Lays something flat on the shell: x points forward, y up, z outwards. */
function Patch({ at: [f, u], side, lift, spin, children }: { at: P; side: 1 | -1; lift: number; spin: number; children: ReactNode }) {
  const [position, turn] = useMemo(() => {
    const here = wrap(f, u, side, lift);
    const forward = wrap(f + 0.002, u, side, lift).sub(here).normalize();
    const up = wrap(f, u + 0.002, side, lift).sub(here).normalize();
    const out = forward.clone().cross(up).multiplyScalar(-side).normalize();
    // On the left the picture would come out mirrored, so it runs backwards there.
    const along = forward.multiplyScalar(-side);
    return [here, new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(along, out.clone().cross(along).normalize(), out))];
  }, []);
  return (
    <group position={position} quaternion={turn}>
      <group rotation-z={side * -spin}>
        {children}
      </group>
    </group>
  );
}

/** The swept tail: a wedge that narrows to a sharp, curved lip. */
const spoiler = () => {
  const profile: P[] = [[-0.072, 0.112], [-0.115, 0.082], [-0.176, 0.034], [-0.158, 0.02], [-0.118, 0.004]];
  return sheet(
    profile.length - 1,
    20,
    (r, c) => {
      const [f, u] = profile[Math.round(r * (profile.length - 1))];
      const x = (c - 0.5) * 2;
      const bend = x * x;
      const far = (-f - 0.072) / 0.104;
      return new Vector3(x * (0.072 - 0.004 * far), u - bend * (0.03 - 0.012 * far), f + bend * (0.004 + 0.04 * far));
    },
    true,
  );
};

export function Helmet() {
  const parts = useMemo(
    () => ({
      shell: shell(),
      spoiler: spoiler(),
      sides: ([1, -1] as const).map((side) => ({
        side,
        visor: visor(side),
        seams: [
          // Visor edge, then the diagonal join of the flip-up chin
          line([...TOP.getPoints(8), ...BOTTOM.getPoints(10).reverse().slice(1)].map((p): P => [p.x * 0.985, p.y * 0.985]), side, 0.0018),
          line([[-0.036, 0.012], [-0.012, -0.03], [0.004, -0.058], [0.024, -0.092]], side, 0.0004),
        ].map((curve) => new TubeGeometry(curve, 48, 0.0009, 4)),
      })),
    }),
    [],
  );
  return (
    <group position={[1.572, 2.406, 0.86]} rotation={[0, -1.95, 0]}>
      <group rotation-x={-0.26}>
        <mesh geometry={parts.shell} material={mat.piano} />
        <mesh geometry={parts.spoiler} material={mat.smoke} />
        {parts.sides.map(({ side, visor: glass, seams }) => (
          <group key={side}>
            <mesh geometry={glass} material={mat.smoke} />
            {seams.map((g, i) => (
              <mesh key={i} geometry={g} material={mat.darkSteel} />
            ))}
            {/* Roof scoop with its mesh mouth, and the chin vent with a bright lip */}
            <Patch at={[0.046, 0.092]} side={side} lift={-0.0015} spin={-0.5}>
              <Box m={mat.piano} size={[0.05, 0.02, 0.012]} round={0.0055} />
              <Box m={mat.mesh} size={[0.004, 0.012, 0.006]} at={[0.024, 0, 0.002]} />
            </Patch>
            <Patch at={[0.112, -0.071]} side={side} lift={-0.001} spin={-0.35}>
              <Box m={mat.mesh} size={[0.036, 0.013, 0.005]} round={0.002} />
              <Box m={mat.steel} size={[0.03, 0.0012, 0.003]} at={[-0.002, -0.0095, 0.001]} />
            </Patch>
          </group>
        ))}
        {/* The little registration sticker */}
        <Patch at={[0.004, -0.0135]} side={1} lift={0.0012} spin={0.42}>
          <Decal
            size={[0.032, 0.0066]}
            detail={5000}
            draw={(c, w, h) => {
              c.fillStyle = "#e9e9e6";
              c.fillRect(-2, -2, w + 4, h + 4);
              c.fillStyle = "#222";
              c.font = "700 13px Helvetica, Arial, sans-serif";
              c.textAlign = "center";
              c.textBaseline = "middle";
              c.fillText("DESIGN REGISTRATION PENDING", w / 2, h / 2 + 1, w * 0.92);
            }}
          />
        </Patch>
        <Box m={mat.red} size={[0.012, 0.02, 0.01]} at={[0.066, -0.078, -0.03]} rotation-x={0.4} />
      </group>
    </group>
  );
}
