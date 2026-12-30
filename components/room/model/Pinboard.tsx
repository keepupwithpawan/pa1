import { BOARD, WARDROBE_X } from "../layout";
import { mat } from "./materials";
import { Ball, Box, Decal, Rod, type Vec3 } from "./parts";
import type { Draw } from "./textures";
import type { MeshStandardMaterial } from "three";

const { w: W, h: H } = BOARD;

/** Board position from fractions measured off the photo: across, then down. */
const at = (across: number, down: number, out = 0.012): Vec3 => [(across - 0.5) * W, (0.5 - down) * H, out];

/** Pipe-cleaner flower with a curling stem. */
function Flower({ place, m, stem }: { place: Vec3; m: MeshStandardMaterial; stem: [number, number][] }) {
  return (
    <group position={place}>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} material={m} position={[Math.cos(a) * 0.017, Math.sin(a) * 0.017, 0.004]} scale={[1, 1, 0.6]} rotation-z={a}>
            <torusGeometry args={[0.0085, 0.0045, 6, 12]} />
          </mesh>
        );
      })}
      <Ball r={0.008} at={[0, 0, 0.009]} m={mat.sun} sides={10} />
      {stem.map(([x, y], i) => (
        <Ball key={i} r={0.0046} at={[x, y, 0.002]} m={m} sides={6} />
      ))}
    </group>
  );
}

function Doll({ place, hat }: { place: Vec3; hat: "flat" | "cone" }) {
  return (
    <group position={place}>
      <Rod m={mat.plastic} r={0.0085} h={0.014} at={[0, -0.03, 0.01]} />
      <Rod m={mat.purple} r={[0.009, 0.0135]} h={0.04} at={[0, -0.008, 0.01]} />
      {[-1, 1].map((side) => (
        <Rod key={side} m={mat.purple} r={[0.004, 0.006]} h={0.026} at={[side * 0.0125, -0.006, 0.011]} rotation-z={side * 0.3} sides={8} />
      ))}
      <Ball r={0.0115} at={[0, 0.02, 0.01]} m={mat.skin} />
      {[-1, 1].map((side) => (
        <Ball key={side} r={0.0017} at={[side * 0.004, 0.0205, 0.0208]} m={mat.black} sides={6} />
      ))}
      <Ball r={0.0009} at={[0, 0.0145, 0.0212]} m={mat.red} sides={6} />
      {hat === "flat" ? (
        <>
          <Rod m={mat.purple} r={0.0125} h={0.007} at={[0, 0.031, 0.01]} />
          <Rod m={mat.brass} r={0.0127} h={0.0015} at={[0, 0.0285, 0.01]} />
        </>
      ) : (
        <>
          <Rod m={mat.brass} r={[0.001, 0.021]} h={0.012} at={[0, 0.033, 0.01]} />
          {[-1, 1].map((side) => (
            <Rod key={side} m={mat.black} r={0.0025} h={0.024} at={[side * 0.013, 0.01, 0.012]} sides={6} />
          ))}
        </>
      )}
    </group>
  );
}

/** Lanyard, ring and a chibi figure in red armour. */
function Keychain() {
  const [x, y] = at(0.55, 0.02);
  return (
    <group name="part:keychain" position={[x, y, 0.02]}>
      <Decal
        size={[0.02, 0.085]}
        detail={2400}
        at={[0, -0.03, 0.002]}
        rotation-z={0.05}
        draw={(c, w, h) => {
          c.fillStyle = "#1a1a1c";
          c.fillRect(-2, -2, w + 4, h + 4);
          c.translate(w / 2, h * 0.4);
          c.rotate(-Math.PI / 2);
          c.fillStyle = "#f2efe8";
          c.fillRect(-h * 0.32, -w * 0.32, h * 0.64, w * 0.64);
          c.fillStyle = "#111";
          c.font = `800 ${w * 0.52}px Helvetica, sans-serif`;
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText("NARUTO", 0, 2, h * 0.58);
        }}
      />
      <Box m={mat.rubber} size={[0.02, 0.088, 0.003]} at={[0, -0.0305, 0]} rotation-z={0.05} />
      <mesh material={mat.steel} position={[0.001, -0.082, 0.002]}>
        <torusGeometry args={[0.008, 0.0011, 6, 20]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} material={mat.steel} position={[0.001, -0.094 - i * 0.006, 0.002]} rotation-y={i * 1.5}>
          <torusGeometry args={[0.0028, 0.0008, 5, 10]} />
        </mesh>
      ))}
      <group position={[0.001, -0.135, 0.004]}>
        <Ball r={0.013} at={[0, 0, 0.004]} m={mat.skin} />
        <Ball r={0.0165} at={[0, 0.004, -0.001]} m={mat.rubber} />
        {Array.from({ length: 13 }, (_, i) => {
          const a = -0.5 + (i / 12) * (Math.PI + 1);
          return (
            <mesh key={i} material={mat.rubber} position={[Math.cos(a) * 0.017, 0.002 + Math.sin(a) * 0.015, 0.002]} rotation-z={a - Math.PI / 2 + (Math.cos(a) > 0 ? -0.7 : 0.7)}>
              <coneGeometry args={[0.006, 0.018, 5]} />
            </mesh>
          );
        })}
        {[-1, 1].map((side) => (
          <mesh key={side} material={mat.rubber} position={[side * 0.012, -0.016, 0]} rotation-z={Math.PI + side * 0.25}>
            <coneGeometry args={[0.007, 0.034, 6]} />
          </mesh>
        ))}
        <Ball r={0.0016} at={[0.005, 0, 0.0172]} m={mat.red} sides={6} />
        <Rod m={mat.red} r={[0.0085, 0.012]} h={0.024} at={[0, -0.024, 0.003]} />
        {[-0.017, -0.024, -0.031].map((h) => (
          <Rod key={h} m={mat.rubber} r={0.0118} h={0.0012} at={[0, h, 0.003]} />
        ))}
        <Rod m={mat.navy} r={0.003} h={0.026} at={[0, -0.02, 0.014]} rotation-z={Math.PI / 2 - 0.2} sides={8} />
        {[-1, 1].map((side) => (
          <Rod key={side} m={mat.navy} r={0.004} h={0.014} at={[side * 0.005, -0.041, 0.003]} sides={8} />
        ))}
      </group>
    </group>
  );
}

type Person = [x: number, y: number, scale: number, shirt: string, skin: string];

/** Stand-ins for the real polaroids: same framing and colours, nobody's face. */
const snapshot =
  (backdrop: [string, string], people: Person[], extra?: Draw, caption?: string): Draw =>
  (c, w, h) => {
    c.fillStyle = "#f6f3ec";
    c.fillRect(-2, -2, w + 4, h + 4);
    const m = w * 0.08;
    const pw = w - 2 * m;
    const ph = h * 0.76;
    c.save();
    c.translate(m, m);
    c.beginPath();
    c.rect(0, 0, pw, ph);
    c.clip();
    const g = c.createLinearGradient(0, 0, 0, ph);
    g.addColorStop(0, backdrop[0]);
    g.addColorStop(1, backdrop[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, pw, ph);
    extra?.(c, pw, ph);
    for (const [x, y, s, shirt, skin] of people) {
      const r = pw * 0.13 * s;
      const px = x * pw;
      const py = y * ph;
      c.fillStyle = shirt;
      c.beginPath();
      c.ellipse(px, py + r * 3.4, r * 2, r * 2.3, 0, 0, 7);
      c.fill();
      c.fillStyle = skin;
      c.fillRect(px - r * 0.35, py + r * 0.6, r * 0.7, r * 0.8);
      c.beginPath();
      c.ellipse(px, py, r * 0.82, r, 0, 0, 7);
      c.fill();
      c.fillStyle = "#1c1412";
      c.beginPath();
      c.ellipse(px, py - r * 0.38, r * 0.95, r * 0.72, 0, Math.PI, 0);
      c.fill();
    }
    c.restore();
    if (!caption) return;
    c.fillStyle = "#33302c";
    c.font = `${h * 0.095}px "Segoe Print", "Bradley Hand", cursive`;
    c.textAlign = "center";
    c.fillText(caption, w / 2, h * 0.945);
  };

const foliage: Draw = (c, w, h) => {
  for (let i = 0; i < 90; i++) {
    c.fillStyle = ["#2f5a2c", "#47793b", "#6c9b4f", "#dfe8d0"][i % 4];
    c.beginPath();
    c.arc(((i * 73) % 100) * 0.01 * w, ((i * 37) % 60) * 0.01 * h, w * 0.045, 0, 7);
    c.fill();
  }
};

const PHOTOS: { id: string; place: Vec3; tilt: number; clip: MeshStandardMaterial; draw: Draw }[] = [
  {
    id: "photo-1", place: at(0.76, 0.42, 0.01), tilt: -0.06, clip: mat.violet,
    draw: snapshot(["#46504c", "#6f7a72"], [[0.5, 0.42, 1.15, "#18181b", "#c08a68"]]),
  },
  {
    id: "photo-2", place: at(0.94, 0.4, 0.006), tilt: 0.02, clip: mat.violet,
    draw: snapshot(["#3f86c9", "#26304a"], [
      [0.86, 0.45, 0.8, "#31302e", "#9a6b4e"], [0.16, 0.5, 0.85, "#7c3a3a", "#b98362"],
      [0.62, 0.48, 1, "#3d3d42", "#b07a58"], [0.38, 0.56, 1, "#5f6f86", "#c08a68"],
    ]),
  },
  {
    id: "photo-3", place: at(0.95, 0.74, 0.008), tilt: 0.03, clip: mat.pink,
    draw: snapshot(["#5b7d4a", "#8a7a5c"], [[0.36, 0.4, 0.75, "#7d1f2c", "#a87553"], [0.64, 0.38, 0.75, "#7d1f2c", "#b98362"]], foliage),
  },
  {
    id: "photo-4", place: at(0.67, 0.86, 0.012), tilt: -0.05, clip: mat.hotPink,
    draw: snapshot(["#d9dcd6", "#a9a598"], [[0.5, 0.42, 1.2, "#6d2231", "#a87553"]], (c, w, h) => {
      c.strokeStyle = "#8d867a";
      c.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        c.beginPath();
        c.moveTo(w * 0.1 + i * w * 0.05, h * 0.5);
        c.lineTo(((i * 61) % 100) * 0.01 * w, 0);
        c.stroke();
      }
    }, "26/2/23 ♥"),
  },
];

export function Pinboard() {
  return (
    <group position={[WARDROBE_X + 0.014, BOARD.y, BOARD.z]} rotation-y={Math.PI / 2}>
      {Array.from({ length: 6 }, (_, i) => (
        <Rod key={`v${i}`} m={mat.rubber} r={i % 5 ? 0.0015 : 0.0025} h={H} at={[(i / 5 - 0.5) * W, 0, 0]} sides={6} />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <Rod key={`h${i}`} m={mat.rubber} r={i % 6 ? 0.0015 : 0.0025} h={W} at={[0, (i / 6 - 0.5) * H, 0]} rotation-z={Math.PI / 2} sides={6} />
      ))}
      <Flower place={at(0.14, 0.1, 0.008)} m={mat.pink} stem={[[-0.02, -0.03], [-0.03, -0.036], [-0.042, -0.044], [-0.05, -0.055], [-0.05, -0.068], [-0.044, -0.08], [-0.042, -0.094], [-0.044, -0.108], [-0.05, -0.12]]} />
      <Flower place={at(0.08, 0.91, 0.008)} m={mat.violet} stem={[[0.022, -0.018], [0.03, -0.01], [0.036, 0], [0.044, 0.008], [0.055, 0.012]]} />
      <Doll place={at(0.23, 0.32)} hat="flat" />
      <Doll place={at(0.42, 0.3)} hat="cone" />
      <Keychain />
      {/* Highlighter */}
      <group name="part:highlighter" position={at(0.33, 0.73, 0.016)}>
        <Box m={mat.yellow} size={[0.024, 0.075, 0.013]} at={[0, -0.018, 0]} round={0.003} />
        <Box m={mat.rubber} size={[0.022, 0.034, 0.012]} at={[0, 0.037, 0]} round={0.003} />
        <Decal
          size={[0.014, 0.062]}
          detail={2400}
          at={[0, -0.018, 0.0068]}
          draw={(c, w, h) => {
            c.fillStyle = "#dcf230";
            c.fillRect(-2, -2, w + 4, h + 4);
            c.translate(w / 2, h / 2);
            c.rotate(Math.PI / 2);
            c.textAlign = "center";
            c.textBaseline = "middle";
            c.fillStyle = "#1a1a1a";
            c.font = `700 ${w * 0.62}px Helvetica, sans-serif`;
            c.fillText("camlin", -h * 0.2, 0);
            c.fillRect(h * 0.1, -w * 0.24, h * 0.36, w * 0.48);
            c.fillStyle = "#dcf230";
            c.font = `700 ${w * 0.26}px Helvetica, sans-serif`;
            c.fillText("HIGHLIGHTER", h * 0.28, 1, h * 0.33);
          }}
        />
      </group>
      {PHOTOS.map(({ id, place, tilt, clip, draw }) => (
        <group key={id} name={`part:${id}`} position={place}>
          <Decal size={[0.062, 0.078]} detail={3600} rotation-z={tilt} draw={draw} />
          <Box m={clip} size={[0.005, 0.026, 0.006]} at={[tilt * -0.4, 0.038, 0.004]} rotation-z={tilt * 2} />
        </group>
      ))}
      {/* Clip holding the light string */}
      <Box m={mat.hotPink} size={[0.006, 0.032, 0.008]} at={at(0.02, -0.02)} />
    </group>
  );
}
