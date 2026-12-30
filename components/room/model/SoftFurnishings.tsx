import { useLayoutEffect, useMemo, useRef } from "react";
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, Object3D, PlaneGeometry } from "three";
import { mat } from "./materials";
import { Cushion, Rod, type Vec3 } from "./parts";

/** A row of thin tassels, used on the rug and the throw. */
export function Fringe({ count, place, length }: {
  count: number;
  place: (i: number, o: Object3D) => void;
  length: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new Object3D();
    for (let i = 0; i < count; i++) {
      place(i, o);
      o.updateMatrix();
      mesh.current!.setMatrixAt(i, o.matrix);
    }
    mesh.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} material={mat.tassel}>
      <boxGeometry args={[0.007, 0.005, length]} />
    </instancedMesh>
  );
}

/** Two sheer white panels, drawn closed across the balcony doors. */
export function Curtains() {
  const panel = useMemo(() => {
    const w = 0.72;
    const h = 2.13;
    const g = new PlaneGeometry(w, h, 84, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const down = 0.5 - p.getY(i) / h; // 0 at the rail, 1 at the hem
      const fold = Math.sin(x * 62) * 0.6 + Math.sin(x * 37 + 1.3 + down * 0.8) * 0.4;
      p.setZ(i, fold * (0.011 + 0.009 * down));
      p.setX(i, x + Math.sin(x * 41 + down * 2) * 0.006 * down);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={[0.2, 0, 0.066]}>
      <Rod m={mat.steel} r={0.009} h={1.44} at={[0, 2.17, 0]} rotation-z={Math.PI / 2} />
      {[-0.355, 0.355].map((x) => (
        <mesh key={x} geometry={panel} material={mat.curtain} position={[x, 1.095, 0]} />
      ))}
    </group>
  );
}

/** Knitted maroon throw, laid across the seat and hanging over its front edge. */
function Throw() {
  const width = 0.8;
  const cloth = useMemo(() => {
    // Side view: back of the seat, over the front edge, then straight down.
    const profile = [[1.56, 0.485], [1.2, 0.482], [1.0, 0.482], [0.955, 0.47], [0.932, 0.43], [0.926, 0.3], [0.92, 0.13]];
    const rows = 36;
    const cols = 24;
    const position: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    for (let r = 0; r <= rows; r++) {
      const t = (r / rows) * (profile.length - 1);
      const k = Math.min(profile.length - 2, Math.floor(t));
      const f = t - k;
      const x = profile[k][0] + (profile[k + 1][0] - profile[k][0]) * f;
      const y = profile[k][1] + (profile[k + 1][1] - profile[k][1]) * f;
      const hang = Math.min(1, Math.max(0, (0.46 - y) / 0.3));
      for (let c = 0; c <= cols; c++) {
        const v = c / cols - 0.5;
        const wave = Math.sin(v * 21 + r * 0.083) * 0.5 + Math.sin(v * 37 + r * 0.27) * 0.3 + 0.8;
        position.push(x - hang * wave * 0.014, y + (1 - hang) * wave * 0.007, v * width * (1 - hang * 0.05) + r * 0.002);
        uv.push(c / cols, r / rows);
        if (r < rows && c < cols) {
          const a = r * (cols + 1) + c;
          index.push(a, a + cols + 1, a + 1, a + 1, a + cols + 1, a + cols + 2);
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(position, 3));
    g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={[0, 0, 1.72]}>
      <mesh geometry={cloth} material={mat.knit} />
      <Fringe
        count={44}
        length={0.06}
        place={(i, o) => {
          o.position.set(0.908, 0.1, -0.31 + i * 0.0174);
          o.rotation.set(Math.PI / 2, 0, 0);
        }}
      />
    </group>
  );
}

const CUSHIONS: { at: Vec3; turn: Vec3; size: number; m: keyof typeof mat }[] = [
  { at: [1.43, 0.635, 0.86], turn: [0, 0.08, 1.2], size: 0.36, m: "mustard" },
  { at: [1.41, 0.625, 1.19], turn: [0, -0.1, 1.15], size: 0.34, m: "tangerine" },
  { at: [1.24, 0.565, 0.98], turn: [0, 0.3, 0.8], size: 0.28, m: "marigold" },
];

export function SofaDressing() {
  return (
    <>
      <Throw />
      {CUSHIONS.map(({ at, turn, size, m }) => (
        <Cushion key={m} m={mat[m]} size={[size, 0.14, size]} at={at} rotation={turn} />
      ))}
    </>
  );
}
