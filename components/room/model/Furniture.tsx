import { useMemo } from "react";
import { CatmullRomCurve3, Shape, Vector3 } from "three";
import { GUITAR, STRINGS } from "../fairyLights";
import { mat } from "./materials";
import { Box, Cushion, Decal, Rod } from "./parts";
import { SofaDressing } from "./SoftFurnishings";

function Chair() {
  const back = useMemo(() => {
    const s = new Shape();
    s.moveTo(-0.18, 0).quadraticCurveTo(-0.27, 0.26, -0.2, 0.48).quadraticCurveTo(0, 0.54, 0.2, 0.48).quadraticCurveTo(0.27, 0.26, 0.18, 0).quadraticCurveTo(0, -0.03, -0.18, 0);
    return s;
  }, []);
  return (
    <group position={[-0.72, 0, 1.3]}>
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} rotation-y={(i * Math.PI * 2) / 5 + 0.3}>
          <Box m={mat.black} size={[0.3, 0.035, 0.045]} at={[0.15, 0.1, 0]} rotation-z={-0.12} round={0.012} />
          <mesh material={mat.black} position={[0.29, 0.035, 0]}>
            <sphereGeometry args={[0.034, 12, 8]} />
          </mesh>
        </group>
      ))}
      <Rod m={mat.darkSteel} r={0.026} h={0.3} at={[0, 0.25, 0]} />
      {/* Faces the desk, turned a little like in the real room */}
      <group name="part:chair" position-y={0.43}>
        <group rotation-y={-0.55}>
        <Box m={mat.mesh} size={[0.48, 0.08, 0.46]} at={[0, 0, 0]} round={0.035} />
        <Box m={mat.black} size={[0.07, 0.2, 0.03]} at={[0, 0.08, 0.25]} round={0.01} rotation-x={0.2} />
        <mesh material={mat.mesh} position={[0, 0.1, 0.25]} rotation-x={0.12}>
          <extrudeGeometry args={[back, { depth: 0.022, bevelSize: 0.014, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 10 }]} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position-x={side * 0.27}>
            <Box m={mat.black} size={[0.05, 0.03, 0.27]} at={[0, 0.21, 0.02]} round={0.014} />
            <Box m={mat.black} size={[0.026, 0.22, 0.04]} at={[0, 0.1, 0.1]} rotation-x={0.3} round={0.01} />
          </group>
        ))}
        </group>
      </group>
    </group>
  );
}

function Sofa() {
  return (
    <group>
      <Box m={mat.velvet} size={[0.78, 0.3, 2.5]} at={[1.36, 0.15, 1.4]} round={0.03} />
      <Box m={mat.velvet} size={[0.8, 0.17, 2.52]} at={[1.35, 0.385, 1.4]} round={0.06} />
      <Cushion m={mat.cloth} size={[0.62, 0.2, 0.42]} at={[1.3, 0.62, 0.42]} rotation-x={0.75} />
      <SofaDressing />
    </group>
  );
}

/** Guitar in its gig bag. */
function Guitar() {
  const bag = useMemo(() => {
    const s = new Shape();
    s.moveTo(0, -0.42);
    s.bezierCurveTo(0.2, -0.42, 0.22, -0.2, 0.15, -0.1);
    s.bezierCurveTo(0.11, -0.03, 0.17, 0.04, 0.11, 0.13);
    s.bezierCurveTo(0.07, 0.19, 0.055, 0.3, 0.06, 0.44);
    s.bezierCurveTo(0.065, 0.54, -0.065, 0.54, -0.06, 0.44);
    s.bezierCurveTo(-0.055, 0.3, -0.07, 0.19, -0.11, 0.13);
    s.bezierCurveTo(-0.17, 0.04, -0.11, -0.03, -0.15, -0.1);
    s.bezierCurveTo(-0.22, -0.2, -0.2, -0.42, 0, -0.42);
    return s;
  }, []);
  return (
    <group name="part:guitar" position={[GUITAR.x, GUITAR.top, 0]}>
      <group position={[0, -0.5, 0.045]}>
        <mesh material={mat.bag}>
          <extrudeGeometry args={[bag, { depth: 0.07, bevelSize: 0.018, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 10 }]} />
        </mesh>
        {/* Front pocket and its zip */}
        <mesh material={mat.rubber} position={[0, -0.24, 0.0905]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.15, 0.15, 0.001, 24, 1, false]} />
        </mesh>
        <Decal
          size={[0.17, 0.075]}
          at={[0.01, -0.22, 0.0925]}
          rotation-z={-0.12}
          draw={(c, w, h) => {
            c.fillStyle = "#1d1d20";
            c.fillRect(-2, -2, w + 4, h + 4);
            c.fillStyle = "#f1f1f1";
            c.strokeStyle = "#f1f1f1";
            c.font = `italic ${h * 0.62}px "Segoe Script", "Brush Script MT", cursive`;
            c.textAlign = "center";
            c.fillText("Henrix", w / 2, h * 0.62, w * 0.92);
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(w * 0.3, h * 0.84);
            c.quadraticCurveTo(w * 0.6, h * 0.7, w * 0.88, h * 0.74);
            c.stroke();
          }}
        />
      </group>
      <Rod m={mat.darkSteel} r={0.007} h={0.1} at={[0, 0.02, 0.05]} rotation-x={Math.PI / 2} sides={8} />
    </group>
  );
}

/** The drain pipe leaving the air conditioner, taped white. */
function Pipe() {
  const path = useMemo(
    () => new CatmullRomCurve3([[0.62, 2.27, 0.08], [0.76, 2.25, 0.07], [0.88, 2.2, 0.05], [0.93, 2.1, 0.045], [0.925, 2.03, 0.045]].map((p) => new Vector3(...p))),
    [],
  );
  return (
    <mesh material={mat.plastic}>
      <tubeGeometry args={[path, 20, 0.026, 10]} />
    </mesh>
  );
}

function Wires() {
  return STRINGS.map(({ curve }, i) => (
    <mesh key={i} material={mat.plastic}>
      <tubeGeometry args={[curve, 150, 0.0016, 3]} />
    </mesh>
  ));
}

function Fan() {
  const blade = useMemo(() => {
    const s = new Shape();
    s.moveTo(0.1, -0.045).lineTo(0.56, -0.075).quadraticCurveTo(0.6, 0, 0.56, 0.075).lineTo(0.1, 0.045).closePath();
    return s;
  }, []);
  return (
    <group position={[0.25, 2.42, 1.25]}>
      <Rod m={mat.frame} r={0.014} h={0.28} at={[0, 0.15, 0]} />
      <Rod m={mat.frame} r={[0.09, 0.07]} h={0.09} />
      <mesh material={mat.plastic} position-y={-0.045} scale={[1, 0.45, 1]}>
        <sphereGeometry args={[0.065, 20, 10]} />
      </mesh>
      <group name="part:fan">
        {[0, 1, 2].map((i) => (
          <group key={i} rotation-y={(i * Math.PI * 2) / 3 + 0.5}>
            <mesh material={mat.wood} rotation-x={-Math.PI / 2 + 0.12}>
              <extrudeGeometry args={[blade, { depth: 0.006, bevelEnabled: false }]} />
            </mesh>
            <Rod m={mat.steel} r={0.03} h={0.012} at={[0.14, -0.004, 0]} />
          </group>
        ))}
      </group>
    </group>
  );
}

function AirConditioner() {
  return (
    <group position={[0.2, 2.36, 0]}>
      <Box m={mat.plastic} size={[0.92, 0.28, 0.21]} at={[0, 0, 0.105]} round={0.035} />
      {/* Pale blue leaves printed on the front */}
      <Decal
        size={[0.34, 0.13]}
        detail={1100}
        at={[-0.24, 0.035, 0.2108]}
        draw={(c, w, h) => {
          c.fillStyle = "#efece6";
          c.fillRect(-2, -2, w + 4, h + 4);
          c.strokeStyle = "#b9c9d6";
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(30, h * 0.8);
          c.bezierCurveTo(w * 0.3, h * 0.1, w * 0.6, h * 0.95, w - 14, h * 0.4);
          c.stroke();
          for (let i = 0; i < 15; i++) {
            const along = i / 14;
            c.fillStyle = ["#a9bfd1", "#c6d3dd", "#90abc3"][i % 3];
            c.beginPath();
            c.ellipse(34 + along * (w - 60), h * (0.62 + 0.2 * Math.sin(along * 7)) + (i % 2 ? -15 : 15), 21 - along * 13, 7 - along * 3.5, (i % 2 ? -0.9 : 0.8) + along * 0.5, 0, 7);
            c.fill();
          }
        }}
      />
      <Box m={mat.steel} size={[0.86, 0.004, 0.01]} at={[0, -0.05, 0.208]} />
      <Box m={mat.black} size={[0.14, 0.055, 0.006]} at={[0.33, -0.08, 0.209]} round={0.002} />
      <Box m={mat.darkSteel} size={[0.8, 0.012, 0.05]} at={[0, -0.137, 0.14]} />
    </group>
  );
}

export function Furniture() {
  return (
    <>
      <Chair />
      <Sofa />
      <Guitar />
      <AirConditioner />
      <Pipe />
      <Wires />
      <Fan />
    </>
  );
}
