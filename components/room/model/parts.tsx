import { useMemo } from "react";
import type { ThreeElements } from "@react-three/fiber";
import { BoxGeometry, PlaneGeometry, type Material } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { decals, onSheet } from "./decals";
import { mat } from "./materials";

export type Vec3 = [number, number, number];

type MeshProps = Omit<ThreeElements["mesh"], "args">;

type BoxProps = MeshProps & {
  size: Vec3;
  at?: Vec3;
  m: Material;
  /** Corner radius; 0 for a sharp box. */
  round?: number;
};

export function Box({ size, at, m, round = 0, ...rest }: BoxProps) {
  const [w, h, d] = size;
  const geometry = useMemo(
    () => (round ? new RoundedBoxGeometry(w, h, d, 2, round) : new BoxGeometry(w, h, d)),
    [w, h, d, round],
  );
  return <mesh geometry={geometry} material={m} position={at} {...rest} />;
}

type RodProps = MeshProps & {
  /** Radius, or top and bottom radius. */
  r: number | [number, number];
  h: number;
  at?: Vec3;
  m: Material;
  sides?: number;
};

export function Rod({ r, h, at, m, sides = 16, ...rest }: RodProps) {
  const [top, bottom] = Array.isArray(r) ? r : [r, r];
  return (
    <mesh material={m} position={at} {...rest}>
      <cylinderGeometry args={[top, bottom, h, sides]} />
    </mesh>
  );
}

export function Ball({ r, at, m, sides = 14, ...rest }: MeshProps & { r: number; at?: Vec3; m: Material; sides?: number }) {
  return (
    <mesh material={m} position={at} {...rest}>
      <sphereGeometry args={[r, sides, Math.round(sides * 0.7)]} />
    </mesh>
  );
}

type DecalProps = MeshProps & {
  size: [number, number];
  at?: Vec3;
  /** Pixels per metre. */
  detail?: number;
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void;
  m?: Material;
};

/** A flat picture. Drawn once, onto the shared sheet. */
export function Decal({ size, at, detail = 1600, draw, m = mat.decals, ...rest }: DecalProps) {
  const [w, h] = size;
  const geometry = useMemo(
    () => onSheet(new PlaneGeometry(w, h), decals.add(Math.round(w * detail), Math.round(h * detail), draw)),
    [],
  );
  return <mesh geometry={geometry} material={m} position={at} {...rest} />;
}

/** A soft cushion with pinched corners. */
export function Cushion({ size, at, m, ...rest }: Omit<BoxProps, "round">) {
  const [w, h, d] = size;
  const geometry = useMemo(() => {
    const g = new BoxGeometry(w, h, d, 14, 2, 14);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const u = (x / w) * 2;
      const v = (z / d) * 2;
      const puff = Math.sqrt(Math.max(0, (1 - u ** 4) * (1 - v ** 4)));
      const crease = 1 + 0.05 * Math.sin(x * 19 + z * 11) + 0.04 * Math.sin(z * 23 - x * 13);
      p.setXYZ(i, x * (1 - 0.09 * (1 - v * v)), p.getY(i) * (0.05 + 0.95 * puff) * crease, z * (1 - 0.09 * (1 - u * u)));
    }
    g.computeVertexNormals();
    return g;
  }, [w, h, d]);
  return <mesh geometry={geometry} material={m} position={at} {...rest} />;
}
