// Lists the fairy lights that can be seen when the room opens, for the loader.
// Run after moving the lights or baking the room: node scripts/loader-lights.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { BULBS } from "../components/room/fairyLights.ts";
import { ANGLE, eyeFrom, lookAt } from "../components/room/framing.ts";

const file = gunzipSync(readFileSync(new URL("../public/room/room.bin", import.meta.url)));
const bytes = file.buffer.slice(file.byteOffset, file.byteOffset + file.length);
const length = file.readUInt32LE(0);
const { meshes } = JSON.parse(file.subarray(4, 4 + length).toString());
const material = new MeshBasicMaterial({ side: DoubleSide });
const solid = meshes.map((m) => {
  const [low, span] = m.position;
  const packed = new Uint16Array(bytes, 4 + length + m.at.position, m.vertices * 3);
  const index = new (m.wide ? Uint32Array : Uint16Array)(bytes, 4 + length + m.at.index, m.indices);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(Float32Array.from(packed, (v, i) => low[i % 3] + (v / 65535) * span[i % 3]), 3));
  geometry.setIndex(new BufferAttribute(index, 1));
  return new Mesh(geometry, material);
});

/** Bulbs are drawn 12 mm nearer than they are; see useGlows in Room.tsx. */
const seenFrom = (aspect) => {
  const eye = new Vector3(...eyeFrom(lookAt(aspect), ANGLE.yaw, ANGLE.pitch, ANGLE.radius));
  return (bulb) => {
    const ray = bulb.clone().sub(eye);
    const far = ray.length() - 0.012;
    return !new Raycaster(eye, ray.normalize(), 0, far).intersectObjects(solid).length;
  };
};
const views = [0.46, 1, 1.9].map(seenFrom);
const lights = BULBS.filter((b) => views.some((seen) => seen(b))).map((b) => b.toArray().map((v) => +v.toFixed(3)));
const partly = BULBS.filter((b) => new Set(views.map((seen) => seen(b))).size > 1).length;
writeFileSync(new URL("../components/room/loaderLights.json", import.meta.url), `[\n${lights.map((l) => `  ${JSON.stringify(l)}`).join(",\n")}\n]\n`);
console.log(`${lights.length} of ${BULBS.length} lights are in sight, ${partly} of them only from some window shapes`);
