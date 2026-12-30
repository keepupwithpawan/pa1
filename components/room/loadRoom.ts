import {
  BufferAttribute,
  BufferGeometry,
  ImageBitmapLoader,
  LinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  type TypedArray,
} from "three";

export const LAYERS = ["day", "fairy", "lamp", "screen"] as const;
export type Layer = (typeof LAYERS)[number];

type Range = [low: number[], span: number[]];

interface MeshEntry {
  part: string;
  surface: string;
  pivot?: [number, number, number];
  position: Range;
  light: Range;
  uv?: Range;
  vertices: number;
  indices: number;
  wide: boolean;
  at: Record<string, number>;
}

export interface RoomMesh extends MeshEntry {
  geometry: BufferGeometry;
}

export interface RoomData {
  meshes: RoomMesh[];
  /** Brightest value in each light map; they are stored relative to it. */
  peaks: Record<Layer, number>;
  lights: Record<Layer, Texture>;
  lightSize: { width: number; height: number };
  textures: Record<string, Texture>;
}

const ATTRIBUTES: Record<string, [new (b: ArrayBuffer, o: number, n: number) => TypedArray, number]> = {
  position: [Uint16Array, 3],
  light: [Uint16Array, 2],
  uv: [Uint16Array, 2],
  color: [Uint8Array, 4],
  normal: [Int8Array, 4],
};

async function loadGeometry() {
  const response = await fetch("/room/room.bin");
  if (!response.ok || !response.body) throw new Error("Couldn't load the room");
  const buffer = await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const length = new DataView(buffer).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length))) as {
    meshes: MeshEntry[];
    layers: Record<Layer, number>;
  };
  const base = 4 + length;
  const meshes = header.meshes.map((entry): RoomMesh => {
    const geometry = new BufferGeometry();
    for (const [name, offset] of Object.entries(entry.at)) {
      if (name === "index") continue;
      const [Type, size] = ATTRIBUTES[name];
      geometry.setAttribute(name, new BufferAttribute(new Type(buffer, base + offset, entry.vertices * size), size, true));
    }
    const Index = entry.wide ? Uint32Array : Uint16Array;
    geometry.setIndex(new BufferAttribute(new Index(buffer, base + entry.at.index, entry.indices), 1));
    return { ...entry, geometry };
  });
  return { meshes, peaks: header.layers };
}

const images = new ImageBitmapLoader().setOptions({
  imageOrientation: "flipY",
  colorSpaceConversion: "none",
  premultiplyAlpha: "none",
});

async function loadTexture(name: string, isLight = false) {
  const texture = new Texture(await images.loadAsync(`/room/${name}.${isLight ? "avif" : "webp"}`));
  texture.flipY = false;
  texture.colorSpace = isLight ? NoColorSpace : SRGBColorSpace;
  if (isLight) {
    texture.generateMipmaps = false;
    texture.minFilter = LinearFilter;
  } else {
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.anisotropy = 4;
  }
  // Once on the graphics chip, the copy in memory is dead weight.
  texture.onUpdate = () => {
    (texture.image as ImageBitmap).close();
    texture.onUpdate = null;
  };
  texture.needsUpdate = true;
  return texture;
}

/** Phones and small machines get light maps a quarter of the size. */
const isModest = () =>
  matchMedia("(pointer: coarse)").matches ||
  ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4 ||
  navigator.hardwareConcurrency <= 4;

const all = async <K extends string>(names: readonly K[], load: (name: K) => Promise<Texture>) =>
  Object.fromEntries(await Promise.all(names.map(async (n) => [n, await load(n)]))) as Record<K, Texture>;

const TEXTURES = ["floor", "teal", "white", "marble", "fluted", "rug", "knit", "decals"] as const;

/** `onProgress` hears how much has arrived, from 0 to 1. */
export async function loadRoom(onProgress: (done: number) => void): Promise<RoomData> {
  const size = isModest() ? "-small" : "";
  let arrived = 0;
  const count = async <T,>(file: Promise<T>) => {
    const loaded = await file;
    onProgress(++arrived / (1 + LAYERS.length + TEXTURES.length));
    return loaded;
  };
  const [geometry, lights, textures] = await Promise.all([
    count(loadGeometry()),
    all(LAYERS, (n) => count(loadTexture(`light-${n}${size}`, true))),
    all(TEXTURES, (n) => count(loadTexture(n))),
  ]);
  const { width, height } = lights.day.image as ImageBitmap;
  return { ...geometry, lights, lightSize: { width, height }, textures: { ...textures, screen: textures.decals } };
}
