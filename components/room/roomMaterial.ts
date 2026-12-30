import {
  Color,
  HalfFloatType,
  Mesh,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  RGBFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type Texture,
  type WebGLRenderer,
} from "three";
import { LAYERS, type RoomData, type RoomMesh } from "./loadRoom";

/** Shared by every surface, so changing the mood means changing four colours. */
export const createMoodUniforms = (room: RoomData) => ({
  ...Object.fromEntries(LAYERS.map((n) => [`${n}Map`, { value: room.lights[n] }])),
  ...(Object.fromEntries(LAYERS.map((n) => [n, { value: new Color(0) }])) as Record<
    (typeof LAYERS)[number],
    { value: Color }
  >),
  /** All four layers added up, for while no light is changing. */
  mixedMap: { value: null as Texture | null },
  mixed: { value: false },
});

export type MoodUniforms = ReturnType<typeof createMoodUniforms>;

// The maps hold fourth roots, which keep the shadows clean in eight bits.
const addLayers = /* glsl */ `
  uniform sampler2D dayMap, fairyMap, lampMap, screenMap;
  uniform vec3 day, fairy, lamp, screen;
  vec3 addLayers(vec2 at) {
    vec3 a = texture2D(dayMap, at).rgb;
    vec3 b = texture2D(fairyMap, at).rgb;
    vec3 c = texture2D(lampMap, at).rgb;
    vec3 d = texture2D(screenMap, at).rgb;
    a *= a; b *= b; c *= c; d *= d;
    return a * a * day + b * b * fairy + c * c * lamp + d * d * screen;
  }
`;

/**
 * Reading four light maps for every pixel is most of the work on a weak graphics
 * chip. Lights rarely change, so between changes they are added up just once.
 */
export function createLightMixer(gl: WebGLRenderer, room: RoomData, mood: MoodUniforms) {
  if (!gl.extensions.has("EXT_color_buffer_float") && !gl.extensions.has("EXT_color_buffer_half_float")) return null;
  const { width, height } = room.lightSize;
  // Eleven, eleven and ten bits: half the memory of full half floats, and there
  // is no transparency to store.
  const target = new WebGLRenderTarget(width, height, {
    ...(gl.extensions.has("EXT_color_buffer_float")
      ? { type: HalfFloatType, format: RGBFormat, internalFormat: "R11F_G11F_B10F" as const }
      : { type: HalfFloatType }),
    depthBuffer: false,
  });
  const material = new ShaderMaterial({
    uniforms: mood,
    vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `${addLayers} varying vec2 at; void main() { gl_FragColor = vec4(addLayers(at), 1.0); }`,
    depthTest: false,
    blending: NoBlending,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new Scene().add(quad);
  const camera = new OrthographicCamera();
  return {
    mix() {
      // A texture can't be read while it is being drawn to.
      mood.mixedMap.value = null;
      gl.setRenderTarget(target);
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      mood.mixedMap.value = target.texture;
      mood.mixed.value = true;
    },
    dispose() {
      mood.mixed.value = false;
      mood.mixedMap.value = null;
      target.dispose();
      material.dispose();
      quad.geometry.dispose();
    },
  };
}

const vertexShader = /* glsl */ `
  attribute vec2 light;
  uniform vec2 lightLow, lightSpan, uvLow, uvSpan;
  uniform vec3 span;
  varying vec2 vLight;
  #ifdef MAP
    varying vec2 vUv;
  #endif
  #ifdef PLAIN
    varying vec3 vColor;
  #endif
  #ifdef GLOSS
    varying vec3 vNormal, vWorld;
  #endif
  void main() {
    vLight = light * lightSpan + lightLow;
    #ifdef MAP
      vUv = uv * uvSpan + uvLow;
    #endif
    #ifdef PLAIN
      vColor = color.rgb * color.rgb;
    #endif
    vec4 world = modelMatrix * vec4(position, 1.0);
    #ifdef GLOSS
      vNormal = mat3(modelMatrix) * (normal / span);
      vWorld = world.xyz;
    #endif
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  ${addLayers}
  uniform sampler2D mixedMap;
  uniform bool mixed;
  uniform vec3 tint;
  uniform float glow;
  varying vec2 vLight;
  #ifdef MAP
    uniform sampler2D map;
    varying vec2 vUv;
  #endif
  #ifdef PLAIN
    varying vec3 vColor;
  #endif
  #ifdef GLOSS
    varying vec3 vNormal, vWorld;
    // A soft reflection of something bright at "from".
    float shine(vec3 ray, vec3 from, float tightness) {
      return pow(max(dot(ray, normalize(from - vWorld)), 0.0), tightness);
    }
  #endif
  void main() {
    vec3 surface = tint;
    #ifdef MAP
      surface *= texture2D(map, vUv).rgb;
    #endif
    #ifdef PLAIN
      surface *= vColor;
    #endif
    vec3 light;
    if (mixed) light = texture2D(mixedMap, vLight).rgb;
    else light = addLayers(vLight);
    vec3 shade = surface * light + surface * glow;
    #ifdef GLOSS
      vec3 n = normalize(vNormal);
      vec3 view = normalize(cameraPosition - vWorld);
      vec3 ray = reflect(-view, n);
      float edge = 0.05 + 0.55 * pow(1.0 - max(dot(n, view), 0.0), 4.0);
      vec3 seen = light * 0.6
        + fairy * (shine(ray, vec3(0.2, 2.55, 0.2), 24.0) + shine(ray, vec3(1.1, 1.6, 0.25), 30.0)) * 0.5
        + fairy * shine(ray, vec3(-0.85, 1.38, 0.28), 40.0) * 0.4
        + lamp * shine(ray, vec3(1.57, 1.13, 0.1), 50.0) * 0.5
        + day * shine(ray, vec3(0.2, 1.3, 0.0), 6.0) * 0.35;
      shade += seen * edge;
    #endif
    gl_FragColor = vec4(shade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    // A touch of noise hides banding in the dark corners.
    float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    gl_FragColor.rgb += (grain - 0.5) / 255.0;
  }
`;

export function createRoomMaterial(mesh: RoomMesh, room: RoomData, mood: MoodUniforms) {
  const map = room.textures[mesh.surface];
  const defines: Record<string, string> = {};
  if (map) defines.MAP = "";
  if (mesh.at.color !== undefined) defines.PLAIN = "";
  if (mesh.at.normal !== undefined) defines.GLOSS = "";
  const tint = { curtain: new Color(0.95, 0.94, 0.92), shade: new Color(1, 0.86, 0.66) }[mesh.surface];
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    defines,
    vertexColors: "PLAIN" in defines,
    side: ["curtain", "shade", "knit"].includes(mesh.surface) ? 2 : 0,
    uniforms: {
      ...mood,
      map: { value: map ?? null },
      tint: { value: tint ?? new Color(1, 1, 1) },
      glow: { value: mesh.surface === "screen" ? 0.9 : 0 },
      span: { value: new Vector3(...mesh.position[1]) },
      lightLow: { value: new Vector2(...mesh.light[0]) },
      lightSpan: { value: new Vector2(...mesh.light[1]) },
      uvLow: { value: new Vector2(...(mesh.uv?.[0] ?? [0, 0])) },
      uvSpan: { value: new Vector2(...(mesh.uv?.[1] ?? [1, 1])) },
    },
  });
}
