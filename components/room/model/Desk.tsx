import { useLayoutEffect, useMemo, useRef } from "react";
import { CylinderGeometry, InstancedMesh, Object3D, Shape } from "three";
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
      <Rod m={mat.cork} r={0.042} h={0.008} at={[-0.665, 1.41, 0.17]} />
      <group position={[-0.665, 1.468, 0.17]}>
        <Rod m={mat.steel} r={0.029} h={0.104} sides={24} />
        <Coke />
      </group>
      <mesh material={mat.black} position={[-0.565, 1.44, 0.14]} scale={[1, 0.75, 0.8]}>
        <sphereGeometry args={[0.045, 18, 14]} />
      </mesh>
    </group>
  );
}

function Coke() {
  const wrap = useMemo(
    () =>
      onSheet(
        new CylinderGeometry(0.0293, 0.0293, 0.09, 24, 1, true, -1.1, 2.2),
        decals.add(300, 210, (c, w, h) => {
          c.fillStyle = "#d9dbde";
          c.fillRect(-2, -2, w + 4, h + 4);
          c.fillStyle = "#d3122a";
          c.font = "italic 700 120px Georgia, serif";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText("coke", w / 2, h / 2, w * 0.92);
        }),
      ),
    [],
  );
  return <mesh geometry={wrap} material={mat.decals} />;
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
  return (
    <group position={[-0.9, 0, 0]}>
      <mesh rotation-x={Math.PI / 2} position-y={DESK_Y} material={mat.teal}>
        <extrudeGeometry args={[top, { depth: 0.035, bevelEnabled: false, curveSegments: 12 }]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={DESK_Y - 0.12} material={mat.teal}>
        <extrudeGeometry args={[top, { depth: 0.025, bevelEnabled: false, curveSegments: 12 }]} />
      </mesh>
      <Box m={mat.plastic} size={[0.3, 0.014, 0.2]} at={[-0.05, DESK_Y - 0.11, 0.42]} />
      {/* The computer stands well back, on a low plinth under the desk */}
      <Box m={mat.teal} size={[0.02, 0.6, 0.2]} at={[0.3, 0.32, 0.11]} />
      <Box m={mat.black} size={[0.21, 0.47, 0.34]} at={[0.14, 0.325, 0.19]} round={0.006} />
      <Box m={mat.darkSteel} size={[0.17, 0.004, 0.003]} at={[0.14, 0.49, 0.361]} />
      <Box m={mat.steel} size={[0.012, 0.012, 0.003]} at={[0.215, 0.525, 0.361]} round={0.001} />
      <Box m={mat.teal} size={[0.4, 0.06, 0.42]} at={[0.13, 0.055, 0.22]} />
      <Box m={mat.white} size={[0.42, 0.025, 0.46]} at={[0.14, 0.0125, 0.24]} />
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
