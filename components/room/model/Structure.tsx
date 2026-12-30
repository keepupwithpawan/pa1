import { useMemo } from "react";
import { Path, Shape } from "three";
import { ROOM, WARDROBE_X } from "../layout";
import { mat } from "./materials";
import { Box, Rod } from "./parts";
import { Curtains, Fringe } from "./SoftFurnishings";

const WINDOW = { left: -0.42, right: 0.82, bottom: 0.08, top: 2.12 };
const DEPTH = ROOM.front + 0.1;
const MID_Z = ROOM.front / 2;
const WIDTH = ROOM.right - ROOM.left;
const MID_X = (ROOM.right + ROOM.left) / 2;

function Walls() {
  const backWall = useMemo(() => {
    const s = new Shape();
    s.moveTo(ROOM.left, 0).lineTo(ROOM.right, 0).lineTo(ROOM.right, ROOM.height).lineTo(ROOM.left, ROOM.height).closePath();
    const hole = new Path();
    hole.moveTo(WINDOW.left, WINDOW.bottom).lineTo(WINDOW.left, WINDOW.top).lineTo(WINDOW.right, WINDOW.top).lineTo(WINDOW.right, WINDOW.bottom).closePath();
    s.holes.push(hole);
    return s;
  }, []);
  const floor = useMemo(() => {
    const m = mat.floor;
    m.map!.repeat.set(WIDTH / 0.8, DEPTH / 0.8);
    return m;
  }, []);
  return (
    <>
      <mesh material={mat.wall} position-z={-0.12}>
        <extrudeGeometry args={[backWall, { depth: 0.12, bevelEnabled: false }]} />
      </mesh>
      <Box round={0} m={floor} size={[WIDTH, 0.1, DEPTH]} at={[MID_X, -0.05, MID_Z]} />
      <Box round={0} m={mat.ceiling} size={[WIDTH, 0.1, DEPTH]} at={[MID_X, ROOM.height + 0.05, MID_Z]} />
      <Box round={0} m={mat.wall} size={[0.1, ROOM.height, DEPTH]} at={[ROOM.right + 0.05, ROOM.height / 2, MID_Z]} />
      <Box round={0} m={mat.wall} size={[0.1, ROOM.height, DEPTH]} at={[ROOM.left - 0.05, ROOM.height / 2, MID_Z]} />
    </>
  );
}

function SlidingDoors() {
  const { left, right, bottom, top } = WINDOW;
  const w = right - left;
  const h = top - bottom;
  const x = (left + right) / 2;
  const y = (top + bottom) / 2;
  return (
    <group>
      {[top, bottom].map((edge) => (
        <Box key={edge} m={mat.frame} size={[w + 0.08, 0.05, 0.16]} at={[x, edge, -0.05]} />
      ))}
      {[0, 0.26, 0.47, 0.71, 1].map((f, i) => (
        <Box key={f} m={mat.frame} size={[i % 4 ? 0.035 : 0.05, h, i % 4 ? 0.05 : 0.16]} at={[left + w * f, y, i % 2 ? -0.03 : -0.07]} />
      ))}
      <Box m={mat.frame} size={[w * 0.29, 0.03, 0.04]} at={[left + w * 0.855, 1.2, -0.05]} />
    </group>
  );
}

function Wardrobe() {
  // Doors from the desk outwards: one teal, the rest white.
  const doors = [
    { z: 0.62, w: 0.56, m: mat.teal },
    { z: 1.18, w: 0.72, m: mat.white },
    { z: 1.9, w: 0.72, m: mat.white },
    { z: 2.62, w: 0.72, m: mat.white },
    { z: 3.34, w: 1.2, m: mat.teal },
  ];
  const depth = WARDROBE_X - ROOM.left;
  const x = (WARDROBE_X + ROOM.left) / 2;
  return (
    <group>
      <Box round={0} m={mat.white} size={[depth - 0.02, 2.36, ROOM.front]} at={[x - 0.01, 1.18, MID_Z]} />
      <Box m={mat.teal} size={[depth + 0.02, 0.07, ROOM.front]} at={[x + 0.01, 2.39, MID_Z]} />
      {doors.map(({ z, w, m }, i) => (
        <group key={z} position={[WARDROBE_X, 0, z + w / 2]}>
          <Box m={m} size={[0.024, 2.02, w - 0.008]} at={[0, 1.33, 0]} />
          <Box m={mat.teal} size={[0.024, 0.29, w - 0.008]} at={[0, 0.165, 0]} />
          <Rod m={mat.steel} r={0.008} h={0.22} at={[0.045, 1.12, i === 1 ? -w / 2 + 0.06 : w / 2 - 0.06]} />
        </group>
      ))}
    </group>
  );
}

function Rug() {
  return (
    <group position={[0.2, 0.006, 1.72]}>
      <mesh rotation-x={-Math.PI / 2} material={mat.rug}>
        <planeGeometry args={[1.36, 2.5]} />
      </mesh>
      <Fringe
        count={68}
        length={0.06}
        place={(i, o) => {
          o.position.set(-0.67 + i * 0.02, -0.002, -1.27 + (i % 3) * 0.004);
          o.rotation.y = ((i * 37) % 10) * 0.05 - 0.25;
        }}
      />
    </group>
  );
}

export function Structure() {
  return (
    <>
      <Walls />
      <SlidingDoors />
      <Curtains />
      <Wardrobe />
      <Rug />
    </>
  );
}
