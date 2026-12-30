import { useMemo } from "react";
import { CylinderGeometry } from "three";
import { decals, onSheet } from "./decals";
import { ROOM } from "../layout";
import { Helmet } from "./Helmet";
import { mat } from "./materials";
import { Ball, Box, Decal, Rod } from "./parts";

const FRONT = 1.47;
const START = 0.42;
const DEPTH = ROOM.front - START;
const MID = START + DEPTH / 2;
const THICK = ROOM.right - FRONT;
const X = FRONT + THICK / 2;

/** Fold-down bed: marble and grooved green panels in a green frame. */
function FoldingBed() {
  return (
    <group>
      <Box m={mat.fluted} size={[THICK, 1.83, DEPTH]} at={[X + 0.015, 1.375, MID]} />
      <Box m={mat.fluted} size={[THICK, 0.09, DEPTH]} at={[X, 2.26, MID]} />
      <Box m={mat.fluted} size={[THICK, 1.84, 0.07]} at={[X, 1.38, START + 0.035]} />
      <Box m={mat.marble} size={[0.03, 0.46, DEPTH - 0.1]} at={[FRONT + 0.004, 1.97, MID + 0.05]} />
      <Box m={mat.marble} size={[0.1, 0.022, DEPTH - 0.08]} at={[FRONT - 0.03, 1.73, MID + 0.04]} />
      <Box m={mat.marble} size={[0.03, 0.56, DEPTH - 0.1]} at={[FRONT + 0.004, 0.78, MID + 0.05]} />
    </group>
  );
}

/** Pleated shade on a brass stem. The bulb inside is added by the light bake. */
export const LAMP = { x: 1.575, y: 0.872, z: 0.1 };

function Lamp() {
  const shade = useMemo(() => {
    const g = new CylinderGeometry(1, 1, 0.13, 72, 1, true);
    const p = g.attributes.position;
    // Every other line stands out, which makes the pleats.
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r = 0.046 + (i % 2 ? 0.0022 : -0.0022);
      p.setXYZ(i, Math.sin(a) * r, 0.065, Math.cos(a) * r);
      p.setXYZ(i + 73, Math.sin(a) * (r + 0.024), -0.065, Math.cos(a) * (r + 0.024));
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={[LAMP.x, LAMP.y, LAMP.z]}>
      <Rod m={mat.brass} r={0.042} h={0.014} at={[0, 0.007, 0]} sides={24} />
      <Rod m={mat.brass} r={0.013} h={0.17} at={[0, 0.095, 0]} />
      <Rod m={mat.brass} r={0.006} h={0.06} at={[0, 0.2, 0]} />
      <mesh geometry={shade} material={mat.shade} position-y={0.255} />
    </group>
  );
}

/** Wrapped round the mug, turned to face the visitor. */
function MugLabel() {
  const geometry = useMemo(
    () =>
      onSheet(
        new CylinderGeometry(0.0404, 0.0384, 0.03, 16, 1, true, -1.45, 1.5),
        decals.add(144, 72, (c, w, h) => {
          c.fillStyle = "#efece6";
          c.fillRect(-2, -2, w + 4, h + 4);
          c.fillStyle = "#222";
          c.font = "italic 700 42px Georgia, serif";
          c.textAlign = "center";
          c.fillText("Coffee", w / 2, h * 0.66, w * 0.95);
        }),
      ),
    [],
  );
  return <mesh geometry={geometry} material={mat.decals} position-y={0.04} />;
}

/** Lies flat, spine to the room. */
function AppleInChina() {
  const [w, h, d] = [0.14, 0.03, 0.195];
  return (
    <group name="part:apple-in-china" position={[1.575, 0.91, 0.28]} rotation-y={-0.06}>
      <Box m={mat.red} size={[w, h, d]} />
      <Box m={mat.cloth} size={[w, h - 0.006, d - 0.004]} at={[0.0015, 0, 0.003]} />
      <Decal
        size={[d, w]}
        detail={1300}
        at={[0, h / 2 + 0.0008, 0]}
        rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
        draw={(c, across, down) => {
          c.fillStyle = "#b9161f";
          c.fillRect(-2, -2, across + 4, down + 4);
          c.textAlign = "center";
          c.fillStyle = "#fff6e6";
          c.font = "800 44px Helvetica, Arial, sans-serif";
          c.fillText("APPLE", across / 2, down * 0.32, across * 0.86);
          c.fillStyle = "#f6cf45";
          c.fillText("IN CHINA", across / 2, down * 0.6, across * 0.86);
          c.fillStyle = "#fff6e6";
          c.font = "600 17px Helvetica, Arial, sans-serif";
          c.fillText("PATRICK McGEE", across / 2, down * 0.86);
        }}
      />
      <Decal
        size={[d, h]}
        detail={2000}
        at={[-w / 2 - 0.0008, 0, 0]}
        rotation-y={-Math.PI / 2}
        draw={(c, long, tall) => {
          c.fillStyle = "#b9161f";
          c.fillRect(-2, -2, long + 4, tall + 4);
          c.textBaseline = "middle";
          c.font = `800 ${tall * 0.56}px Helvetica, Arial, sans-serif`;
          c.fillStyle = "#fff6e6";
          c.fillText("APPLE", long * 0.05, tall * 0.54, long * 0.26);
          c.fillStyle = "#f6cf45";
          c.fillText("IN CHINA", long * 0.33, tall * 0.54, long * 0.36);
          c.fillStyle = "#fff6e6";
          c.font = `600 ${tall * 0.3}px Helvetica, Arial, sans-serif`;
          c.fillText("McGEE", long * 0.78, tall * 0.54, long * 0.18);
        }}
      />
    </group>
  );
}

/** A picture book, stood up so its cover shows. */
function MuttBook() {
  const [w, h, d] = [0.17, 0.2, 0.018];
  return (
    <group name="part:mutt-book" position={[1.585, 1.548 + h / 2, 0.1]}>
      <group rotation-x={-0.1}>
        <Box m={mat.cloth} size={[w, h, d]} />
        <Decal
          size={[w, h]}
          detail={1900}
          at={[0, 0, d / 2 + 0.0008]}
          draw={(c, across, down) => {
            const middle = across / 2;
            c.fillStyle = "#f0e3c2";
            c.fillRect(-2, -2, across + 4, down + 4);
            c.strokeStyle = "#a5502a";
            c.lineWidth = 3;
            c.strokeRect(9, 9, across - 18, down - 18);
            c.textAlign = "center";
            c.fillStyle = "#8a3318";
            c.font = "700 35px Georgia, serif";
            c.fillText("GOKARNA", middle, 52, across * 0.84);
            c.fillText("PARTAGALI", middle, 90, across * 0.84);
            c.font = "600 24px Georgia, serif";
            c.fillText("JEVOTTAM MUTT", middle, 121, across * 0.84);
            // The rising sun behind a temple tower and its lamps
            c.fillStyle = "#e9a23b";
            c.beginPath();
            c.arc(middle, 262, 82, 0, 7);
            c.fill();
            c.strokeStyle = "#d98a2b";
            c.lineWidth = 2;
            for (let r = 94; r < 130; r += 11) {
              c.beginPath();
              c.arc(middle, 262, r, Math.PI, 0);
              c.stroke();
            }
            c.fillStyle = "#7a2a18";
            for (let i = 0; i < 6; i++) c.fillRect(middle - 62 + i * 8, 318 - i * 20, 124 - i * 16, 17);
            c.beginPath();
            c.ellipse(middle, 214, 21, 15, 0, Math.PI, 0);
            c.fill();
            c.fillRect(middle - 1.5, 176, 3, 26);
            c.beginPath();
            c.moveTo(middle, 176);
            c.lineTo(middle + 21, 183);
            c.lineTo(middle, 190);
            c.fill();
            c.fillRect(24, 335, across - 48, 8);
            c.fillStyle = "#f0e3c2";
            c.beginPath();
            c.arc(middle, 318, 11, Math.PI, 0);
            c.fill();
            c.fillRect(middle - 11, 318, 22, 17);
            for (const x of [46, across - 46]) {
              c.fillStyle = "#7a2a18";
              c.fillRect(x - 2.5, 270, 5, 66);
              c.fillStyle = "#f7c548";
              c.beginPath();
              c.ellipse(x, 262, 5, 9, 0, 0, 7);
              c.fill();
            }
          }}
        />
      </group>
    </group>
  );
}

function Shelves() {
  const shelf = (y: number) => <Box m={mat.marble} size={[0.3, 0.036, 0.4]} at={[1.6, y, 0.21]} />;
  return (
    <group>
      {shelf(2.2)}
      {shelf(1.53)}
      {shelf(0.853)}
      {/* Speaker on the top shelf */}
      <Rod m={mat.rubber} r={0.034} h={0.1} at={[1.58, 2.27, 0.2]} sides={20} />
      {[0, 1, 2, 3].map((i) => (
        <Rod key={i} m={mat.black} r={0.0355} h={0.008} at={[1.58, 2.235 + i * 0.022, 0.2]} sides={20} />
      ))}
      <Ball r={0.034} at={[1.58, 2.32, 0.2]} m={mat.rubber} />
      {/* Picture book and coffee mug */}
      <MuttBook />
      <group position={[1.585, 1.548, 0.27]}>
        <Rod m={mat.plastic} r={[0.041, 0.036]} h={0.078} at={[0, 0.039, 0]} sides={24} />
        <Rod m={mat.rubber} r={0.036} h={0.001} at={[0, 0.079, 0]} sides={20} />
        <mesh material={mat.plastic} position={[-0.046, 0.04, 0]}>
          <torusGeometry args={[0.02, 0.0055, 8, 18]} />
        </mesh>
        <MugLabel />
      </group>
      <Lamp />
      {/* Bedside reading */}
      <Box m={mat.cloth} size={[0.13, 0.022, 0.18]} at={[1.585, 0.883, 0.285]} rotation-y={0.1} />
      <AppleInChina />
      {/* Socket and charger, on the wall under the guitar */}
      <Box m={mat.plastic} size={[0.15, 0.08, 0.012]} at={[1.27, 1.0, 0.006]} round={0.004} />
      <Box m={mat.rubber} size={[0.035, 0.03, 0.03]} at={[1.25, 0.995, 0.025]} round={0.004} />
      <Rod m={mat.plastic} r={0.002} h={0.4} at={[1.255, 0.79, 0.03]} sides={5} />
    </group>
  );
}

export function Bedside() {
  return (
    <>
      <FoldingBed />
      <Shelves />
      <Helmet />
    </>
  );
}
