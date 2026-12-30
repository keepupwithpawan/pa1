import { useLayoutEffect, useMemo, useRef } from "react";
import { InstancedMesh, LatheGeometry, Object3D, Shape, Vector2 } from "three";
import { DESK_Y, SCREEN, WARDROBE_X } from "../layout";
import { Books } from "./Books";
import { decals, onSheet } from "./decals";
import { mat } from "./materials";
import { Box, Decal, Rod, type Vec3 } from "./parts";
import { Pinboard } from "./Pinboard";
import { picture } from "./textures";

/** Only the stand: the display is drawn at run time, as its width follows the window. */
function MonitorStand() {
  const { x, y, z } = SCREEN.center;
  return (
    <group position={[x, y, z]}>
      <Rod m={mat.black} r={0.022} h={0.2} at={[0, -0.22, -0.045]} />
      <Box m={mat.black} size={[0.24, 0.012, 0.17]} at={[0, DESK_Y - y + 0.007, -0.03]} round={0.004} />
    </group>
  );
}

function Keyboard() {
  const keys = useRef<InstancedMesh>(null);
  const cols = 17;
  const rows = 5;
  useLayoutEffect(() => {
    const o = new Object3D();
    for (let i = 0; i < cols * rows; i++) {
      o.position.set(-0.2 + (i % cols) * 0.025, 0.016, -0.048 + Math.floor(i / cols) * 0.024);
      o.updateMatrix();
      keys.current!.setMatrixAt(i, o.matrix);
    }
    keys.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group position={[-0.93, DESK_Y + 0.012, 0.42]} rotation-x={0.06}>
      <Box m={mat.plastic} size={[0.45, 0.022, 0.145]} round={0.01} />
      <instancedMesh ref={keys} args={[undefined, undefined, cols * rows]} material={mat.plastic}>
        <cylinderGeometry args={[0.0095, 0.0105, 0.01, 8]} />
      </instancedMesh>
    </group>
  );
}

function Plant() {
  const leaves = useMemo(
    () =>
      Array.from({ length: 54 }, (_, i) => {
        const a = i * 2.4;
        const r = 0.012 + (i / 54) * 0.036;
        return { at: [Math.cos(a) * r, 0.09 - r * 0.7 + (i % 5) * 0.007, Math.sin(a) * r] as Vec3, a };
      }),
    [],
  );
  return (
    <group position={[-0.945, 1.408, 0.075]} scale={0.8}>
      <Rod m={mat.plastic} r={[0.036, 0.028]} h={0.055} at={[0, 0.0275, 0]} />
      {leaves.map(({ at, a }, i) => (
        <mesh key={i} position={at} rotation={[a, a * 2, a]} material={mat.leaf}>
          <coneGeometry args={[0.007, 0.034, 4]} />
        </mesh>
      ))}
    </group>
  );
}

function Shelf() {
  return (
    <group>
      <Box m={mat.glass} size={[0.78, 0.012, 0.25]} at={[-0.9, 1.4, 0.13]} />
      <Books />
      <Plant />
      {/* Cream leather pouch in front of the books */}
      <mesh material={mat.leather} position={[-1.175, 1.437, 0.205]} rotation-z={-0.16} scale={[1, 0.52, 0.55]}>
        <sphereGeometry args={[0.058, 18, 12]} />
      </mesh>
      {/* Two retired phones on a paperback, a watch, a can and a speaker */}
      <group position={[-0.885, 1.407, 0.13]}>
        <Box m={mat.plastic} size={[0.064, 0.128, 0.01]} at={[0, 0.065, 0]} rotation-x={-0.12} round={0.004} />
        <Box m={mat.darkGlass} size={[0.054, 0.092, 0.002]} at={[0, 0.068, 0.005]} rotation-x={-0.12} />
      </group>
      <Box m={mat.cloth} size={[0.13, 0.022, 0.09]} at={[-0.795, 1.418, 0.2]} />
      <Box m={mat.steel} size={[0.045, 0.1, 0.014]} at={[-0.79, 1.48, 0.17]} rotation-x={-0.12} round={0.004} />
      <Box m={mat.darkGlass} size={[0.036, 0.042, 0.002]} at={[-0.79, 1.5, 0.176]} rotation-x={-0.12} />
      <Rod m={mat.cork} r={0.042} h={0.008} at={[-0.665, 1.41, 0.17]} sides={32} />
      <Coke />
      <mesh material={mat.black} position={[-0.565, 1.44, 0.14]} scale={[1, 0.75, 0.8]}>
        <sphereGeometry args={[0.045, 18, 14]} />
      </mesh>
    </group>
  );
}

/** Outline of the can from the shoulder down: radius and height. */
const CAN: [number, number][] = [
  [0.0263, 0.1055], [0.0268, 0.1035], [0.0285, 0.0995], [0.0304, 0.0955], [0.0314, 0.092], [0.0316, 0.088],
  [0.0316, 0.012], [0.0311, 0.008], [0.0296, 0.0045], [0.0268, 0.0015],
];

/** Light and dark bands, as brushed aluminium reflects a room. Drawn, as the lighting is baked. */
function aluminium(c: CanvasRenderingContext2D, w: number, h: number) {
  const metal = c.createLinearGradient(0, 0, w, 0);
  const bands: [number, string][] = [
    [0, "#4d5155"], [0.12, "#6d7175"], [0.18, "#a9adb1"], [0.215, "#f6f7f8"], [0.25, "#e4e6e8"], [0.29, "#a4a8ac"],
    [0.36, "#8b8f94"], [0.46, "#a9adb1"], [0.54, "#c3c6c9"], [0.62, "#b0b4b8"], [0.66, "#dfe1e3"], [0.695, "#ffffff"],
    [0.73, "#c9ccd0"], [0.78, "#7f8388"], [0.86, "#565a5f"], [0.9, "#83878b"], [1, "#4d5155"],
  ];
  bands.forEach(([at, color]) => metal.addColorStop(at, color));
  c.fillStyle = metal;
  c.fillRect(-2, -2, w + 4, h + 4);
  for (let i = 0; i < 260; i++) {
    c.fillStyle = i % 2 ? "rgba(255,255,255,.05)" : "rgba(40,45,52,.05)";
    c.fillRect((i * 97.31) % w, 0, 1 + (i % 3) * 0.5, h);
  }
  // The shoulder turns up to the light, the foot down to the shelf.
  const turn = c.createLinearGradient(0, 0, 0, h);
  turn.addColorStop(0, "rgba(60,64,70,.55)");
  turn.addColorStop(0.05, "rgba(255,255,255,.45)");
  turn.addColorStop(0.12, "rgba(255,255,255,.12)");
  turn.addColorStop(0.17, "rgba(50,55,62,.2)");
  turn.addColorStop(0.2, "rgba(50,55,62,0)");
  turn.addColorStop(0.88, "rgba(50,55,62,0)");
  turn.addColorStop(1, "rgba(40,44,50,.65)");
  c.fillStyle = turn;
  c.fillRect(-2, -2, w + 4, h + 4);
}

function Coke() {
  const [label, back] = useMemo(() => {
    // The printed side covers what can be seen; the rest is plain metal.
    const half = 1.95;
    const points = CAN.map(([r, y]) => new Vector2(r, y)).reverse();
    const front = new LatheGeometry(points, 28, -half, half * 2);
    const { position, uv } = front.attributes;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (position.getY(i) - CAN.at(-1)![1]) / (CAN[0][1] - CAN.at(-1)![1]));
    const picture = decals.add(640, 538, (c, width, height) => {
      const [w, h] = [500, 420];
      c.scale(width / w, height / h);
      aluminium(c, w, h);
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      const word = (text: string, size: number, x: number, y: number, narrow: number) => {
        c.save();
        c.translate(x, y);
        c.scale(narrow, 1);
        c.font = `700 ${size}px Georgia, "Times New Roman", serif`;
        // A hairline of dark and light round the ink, as if pressed into the metal.
        c.fillStyle = "rgba(255,255,255,.45)";
        c.fillText(text, 1, 1);
        c.fillStyle = "#c8102e";
        c.fillText(text, 0, 0);
        c.restore();
      };
      word("Diet", 58, w * 0.4, h * 0.35, 0.86);
      word("Coke", 150, w * 0.5, h * 0.66, 0.74);
      c.strokeStyle = "#4f5358";
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(w / 2, h * 0.8, 40, 17, 0, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = "#3f4347";
      c.font = "700 11px Helvetica, Arial, sans-serif";
      c.fillText("ZERO", w / 2, h * 0.8 - 1);
      c.fillText("SUGAR", w / 2, h * 0.8 + 10);
      // The lettering catches the same light as the metal.
      c.globalCompositeOperation = "soft-light";
      const shine = c.createLinearGradient(0, 0, w, 0);
      ([[0, 0], [0.22, 0.5], [0.36, 0], [0.6, 0.1], [0.7, 0.65], [0.8, 0], [1, 0]] as const).forEach(([at, a]) => shine.addColorStop(at, `rgba(255,255,255,${a})`));
      c.fillStyle = shine;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "source-over";
    });
    return [onSheet(front, picture), new LatheGeometry(points, 16, half, Math.PI * 2 - half * 2)];
  }, []);
  // The rolled rim, down to the sunken lid.
  const rim = useMemo(
    () =>
      new LatheGeometry(
        ([[0, 0.1035], [0.0226, 0.1035], [0.0236, 0.1028], [0.0246, 0.1075], [0.0256, 0.1084], [0.0268, 0.1078], [0.0271, 0.1064], [0.0263, 0.1052]] as const)
          .map(([r, y]) => new Vector2(r, y))
          .reverse(),
        28,
      ),
    [],
  );
  return (
    <group position={[-0.665, 1.414, 0.17]} rotation-y={-0.36}>
      <mesh geometry={label} material={mat.decals} />
      <mesh geometry={back} material={mat.steel} />
      <mesh geometry={rim} material={mat.steel} />
      {/* The pull tab and the opening it sits behind */}
      <group position={[0, 0.1042, 0]} rotation-y={0.5}>
        <mesh material={mat.steel} position={[0, 0.0012, -0.004]} rotation-x={Math.PI / 2} scale={[0.8, 1.15, 1]}>
          <torusGeometry args={[0.0075, 0.0016, 6, 16]} />
        </mesh>
        <Rod m={mat.steel} r={0.0032} h={0.002} at={[0, 0.0012, 0.0045]} sides={12} />
        <mesh material={mat.darkSteel} position={[0, -0.0004, 0.0125]} rotation-x={Math.PI / 2} scale={[1, 0.75, 1]}>
          <torusGeometry args={[0.0085, 0.0005, 5, 20]} />
        </mesh>
      </group>
    </group>
  );
}

function Cabinet() {
  return (
    <group position={[-0.9, 2.02, 0]}>
      <Box m={mat.white} size={[0.78, 0.68, 0.32]} at={[0, 0, 0.16]} />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.198, 0, 0.33]}>
          <Box m={mat.teal} size={[0.39, 0.68, 0.022]} />
          <Box m={mat.darkGlass} size={[0.26, 0.52, 0.004]} at={[0, 0, 0.012]} />
          <Rod m={mat.darkSteel} r={0.007} h={0.16} at={[side * -0.165, -0.2, 0.03]} />
        </group>
      ))}
      <Decal size={[0.2, 0.32]} detail={1250} at={[0.394, 0.06, 0.17]} rotation-y={Math.PI / 2} draw={picture} />
    </group>
  );
}

/** Cat-ear headphones hanging above the wire board. */
function Headphones() {
  return (
    <group position={[WARDROBE_X + 0.075, 1.58, 0.4]} rotation-y={Math.PI / 2 + 0.35}>
      <mesh material={mat.black}>
        <torusGeometry args={[0.085, 0.012, 10, 24, Math.PI]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh material={mat.black} position={[side * 0.085, -0.035, 0]} rotation-z={Math.PI / 2} scale={[1.2, 1, 1]}>
            <cylinderGeometry args={[0.045, 0.05, 0.045, 24]} />
          </mesh>
          <mesh material={mat.red} position={[side * 0.109, -0.035, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.016, 0.016, 0.003, 16]} />
          </mesh>
          <mesh material={mat.black} position={[side * 0.05, 0.095, 0]} rotation-z={side * -0.45}>
            <coneGeometry args={[0.022, 0.045, 4]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function DeskTop() {
  // The right end of the desk is rounded off.
  const top = useMemo(() => {
    const s = new Shape();
    s.moveTo(-0.4, 0).lineTo(0.38, 0).lineTo(0.38, 0.36).quadraticCurveTo(0.38, 0.56, 0.16, 0.56).lineTo(-0.4, 0.56).closePath();
    return s;
  }, []);
  // That end is one solid piece, down to the shelf for the keyboard.
  const corner = useMemo(() => {
    const s = new Shape();
    s.moveTo(0.14, 0).lineTo(0.38, 0).lineTo(0.38, 0.36).quadraticCurveTo(0.38, 0.56, 0.16, 0.56).lineTo(0.14, 0.56).closePath();
    return s;
  }, []);
  return (
    <group position={[-0.9, 0, 0]}>
      <mesh rotation-x={Math.PI / 2} position-y={DESK_Y - 0.035} material={mat.teal}>
        <extrudeGeometry args={[corner, { depth: 0.085, bevelEnabled: false, curveSegments: 12 }]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={DESK_Y} material={mat.teal}>
        <extrudeGeometry args={[top, { depth: 0.035, bevelEnabled: false, curveSegments: 12 }]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={DESK_Y - 0.12} material={mat.teal}>
        <extrudeGeometry args={[top, { depth: 0.025, bevelEnabled: false, curveSegments: 12 }]} />
      </mesh>
      <Box m={mat.plastic} size={[0.3, 0.014, 0.2]} at={[-0.05, DESK_Y - 0.11, 0.42]} />
      {/* The computer fills the corner under the desk, from its plinth to the shelf */}
      <group position={[0.262, 0.34, 0.21]}>
        <Box m={mat.black} size={[0.215, 0.5, 0.38]} round={0.006} />
        <Box m={mat.mesh} size={[0.15, 0.44, 0.004]} at={[-0.022, 0, 0.19]} round={0.001} />
        <Box m={mat.darkSteel} size={[0.003, 0.46, 0.004]} at={[0.062, 0, 0.19]} />
        <Box m={mat.steel} size={[0.012, 0.012, 0.004]} at={[0.085, 0.215, 0.19]} round={0.001} />
        <Box m={mat.darkGlass} size={[0.004, 0.42, 0.31]} at={[0.108, 0, 0]} />
      </group>
      <Box m={mat.teal} size={[0.34, 0.065, 0.44]} at={[0.21, 0.0575, 0.23]} />
      <Box m={mat.white} size={[0.36, 0.025, 0.47]} at={[0.225, 0.0125, 0.25]} />
    </group>
  );
}

/** Sits on the fold-out flap, just right of the monitor. */
function Laptop() {
  return (
    <group position={[-0.315, DESK_Y + 0.001, 0.28]} rotation-y={0.06}>
      <Box m={mat.black} size={[0.36, 0.018, 0.25]} round={0.004} />
      <Decal
        size={[0.31, 0.11]}
        detail={800}
        at={[0, 0.0095, -0.03]}
        rotation-x={-Math.PI / 2}
        draw={(c, w, h) => {
          c.fillStyle = "#101012";
          c.fillRect(-2, -2, w + 4, h + 4);
          c.fillStyle = "#37383c";
          const key = w / 15;
          const row = h / 5;
          for (let y = 0; y < 5; y++)
            for (let x = 0; x < 15; x++) {
              const space = y === 4 && x >= 4 && x < 9;
              if (space && x > 4) continue;
              c.fillRect(x * key + 1, y * row + 1, (space ? 5 : 1) * key - 2, row - 2);
            }
        }}
      />
      <Box m={mat.darkSteel} size={[0.1, 0.002, 0.065]} at={[0, 0.01, 0.075]} />
      <group position={[0, 0.008, -0.125]} rotation-x={-0.28}>
        <Box m={mat.black} size={[0.36, 0.24, 0.01]} at={[0, 0.12, 0]} round={0.004} />
        <Decal
          m={mat.screen}
          size={[0.335, 0.21]}
          at={[0, 0.123, 0.0056]}
          detail={2000}
          draw={(c, w, h) => {
            c.fillStyle = "#1f8a4c";
            c.fillRect(-2, -2, w + 4, h + 4);
            c.fillStyle = "#fff";
            c.font = "500 36px Helvetica, sans-serif";
            c.textAlign = "center";
            c.fillText("Your mind is for having", w / 2, h * 0.47);
            c.fillText("ideas, not holding them", w / 2, h * 0.59);
          }}
        />
      </group>
    </group>
  );
}

export function Desk() {
  return (
    <group>
      <Box round={0} m={mat.white} size={[0.8, 1.0, 0.012]} at={[-0.9, 1.2, 0.006]} />
      <DeskTop />
      <MonitorStand />
      <Keyboard />
      <Cabinet />
      <Shelf />
      <Headphones />
      <Pinboard />
      {/* Bottle */}
      <group position={[-0.555, DESK_Y, 0.065]}>
        <Rod m={mat.cork} r={0.048} h={0.007} at={[0, 0.004, 0]} />
        <Rod m={mat.orange} r={[0.033, 0.036]} h={0.2} at={[0, 0.107, 0]} />
        <Rod m={mat.navy} r={[0.029, 0.033]} h={0.035} at={[0, 0.224, 0]} />
      </group>
      {/* Pens and a highlighter */}
      <group position={[-1.24, DESK_Y, 0.19]}>
        <Box m={mat.plastic} size={[0.06, 0.08, 0.06]} at={[0, 0.04, 0]} />
        {[mat.steel, mat.navy, mat.yellow, mat.black].map((m, i) => (
          <Rod key={i} m={m} r={0.004} h={0.14} at={[-0.016 + i * 0.011, 0.1, (i % 2) * 0.014]} rotation-z={(i - 1.5) * -0.08} sides={10} />
        ))}
      </group>
      {/* Vertical mouse */}
      <mesh material={mat.plastic} position={[-0.63, DESK_Y + 0.03, 0.42]} rotation={[0, 0.2, 0.55]} scale={[0.55, 1, 1.15]}>
        <sphereGeometry args={[0.042, 18, 14]} />
      </mesh>
      {/* Notebook and pen */}
      <Box m={mat.black} size={[0.12, 0.012, 0.17]} at={[-0.6, DESK_Y + 0.007, 0.2]} rotation-y={0.1} />
      <Rod m={mat.steel} r={0.004} h={0.13} at={[-0.6, DESK_Y + 0.018, 0.21]} rotation={[Math.PI / 2, 0, 0.3]} />
      {/* Fold-out flap for the laptop */}
      <Box m={mat.plastic} size={[0.38, 0.02, 0.32]} at={[-0.315, DESK_Y - 0.02, 0.27]} />
      <Rod m={mat.steel} r={0.008} h={0.4} at={[-0.34, DESK_Y - 0.17, 0.27]} rotation-z={-0.9} />
      <Laptop />
    </group>
  );
}
