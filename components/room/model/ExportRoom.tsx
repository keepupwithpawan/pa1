"use client";

import { useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  type Object3D,
} from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BULBS } from "../fairyLights";
import { LAMP } from "./Bedside";
import { RoomModel } from "./RoomModel";

const PLAIN = ["paint", "gloss"];

/** Small things people look at closely get finer lightmaps. */
const isDetail = (g: BufferGeometry) => {
  g.computeBoundingSphere();
  const { center: c, radius } = g.boundingSphere!;
  return radius < 0.35 && c.y > 0.5 && ((c.x < 0 && c.z < 0.65) || (c.x > 0.8 && c.z < 1.3));
};

/** Bakes transforms in and merges everything that can share a draw. */
function flatten(root: Object3D) {
  root.updateMatrixWorld(true);
  const groups = new Map<string, { material: MeshStandardMaterial; part: Object3D | null; pieces: BufferGeometry[] }>();
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as MeshStandardMaterial;
    let part: Object3D | null = mesh;
    while (part && !part.name.startsWith("part:")) part = part.parent;
    const matrices: Matrix4[] = [];
    if (mesh instanceof InstancedMesh) {
      for (let i = 0; i < mesh.count; i++) {
        const m = new Matrix4();
        mesh.getMatrixAt(i, m);
        matrices.push(m.premultiply(mesh.matrixWorld));
      }
    } else matrices.push(mesh.matrixWorld);
    for (const matrix of matrices) {
      const source = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      const g = new BufferGeometry();
      g.setAttribute("position", source.attributes.position);
      g.setAttribute("normal", source.attributes.normal);
      g.setAttribute("uv", source.attributes.uv);
      g.applyMatrix4(matrix);
      const repeat = material.map?.repeat;
      const { uv } = g.attributes;
      if (repeat) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * repeat.x, uv.getY(i) * repeat.y);
      // Grooves are the same width on every board, whatever its size.
      const at = g.attributes.position;
      if (material.name === "fluted") for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getZ(i), at.getY(i));
      if (PLAIN.includes(material.name)) {
        // Square roots, because eight bits of linear colour band badly in the dark.
        const { r, g: green, b } = material.color;
        const color = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < color.length; i += 3) color.set([Math.sqrt(r), Math.sqrt(green), Math.sqrt(b)], i);
        g.setAttribute("color", new BufferAttribute(color, 3));
      }
      const key = [part?.name.slice(5) ?? (isDetail(g) ? "detail" : "room"), material.name].join("|");
      if (!groups.has(key)) groups.set(key, { material, part, pieces: [] });
      groups.get(key)!.pieces.push(g);
    }
  });

  const out = new Group();
  for (const [key, { material, part, pieces }] of groups) {
    const mesh = new Mesh(mergeGeometries(pieces), new MeshStandardMaterial({ name: material.name, map: material.map?.clone() ?? null }));
    mesh.material.map?.repeat.set(1, 1);
    mesh.name = key;
    if (part) mesh.userData.pivot = part.getWorldPosition(new Vector3()).toArray();
    out.add(mesh);
  }
  out.userData.bulbs = BULBS.map((p) => p.toArray());
  out.userData.lamp = [LAMP.x, LAMP.y + 0.255, LAMP.z];
  return out;
}

function Exporter({ onDone }: { onDone: (message: string) => void }) {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const flat = flatten(scene);
    new GLTFExporter().parseAsync(flat, { binary: true, onlyVisible: false }).then((glb) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([glb as ArrayBuffer]));
      link.download = "room-source.glb";
      link.click();
      const triangles = flat.children.reduce((n, m) => n + (m as Mesh).geometry.attributes.position.count / 3, 0);
      onDone(`Exported ${flat.children.length} meshes, ${Math.round(triangles)} triangles`);
    });
  }, [scene]);
  return null;
}

/** Development only, at /dev-room. With ?eye=x,y,z&at=x,y,z it just shows the model. */
export function ExportRoom() {
  const query = new URLSearchParams(location.search);
  const point = (name: string) => query.get(name)?.split(",").map(Number) as [number, number, number] | undefined;
  const eye = point("eye");
  const [status, setStatus] = useState("Exporting the room");
  return (
    <div className="fixed inset-0 z-50 bg-white p-8 text-black">
      <p data-status>{status}</p>
      <div className="h-[70vh]">
        <Canvas camera={{ position: eye ?? [0.4, 1.4, 3.7], fov: 50, near: 0.02 }} onCreated={({ camera }) => camera.lookAt(...(point("at") ?? [0, 1.3, 0]))}>
          <hemisphereLight intensity={2} />
          <directionalLight position={[1, 2, 4]} intensity={2} />
          <RoomModel />
          {!eye && <Exporter onDone={setStatus} />}
        </Canvas>
      </div>
    </div>
  );
}
