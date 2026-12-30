import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, NoBlending, ShaderMaterial, TubeGeometry, type Group, type PerspectiveCamera } from "three";
import { CameraRig } from "./CameraRig";
import { BULBS, STRINGS } from "./fairyLights";
import { BOARD, SCREEN, pageSize, screenWidth } from "./layout";
import { LAYERS, type RoomData } from "./loadRoom";
import { createLightMixer, createMoodUniforms, createRoomMaterial } from "./roomMaterial";
import { SPOTS, type Action, type View } from "./spots";

export interface Mood {
  night: boolean;
  fairy: boolean;
  lamp: boolean;
  fan: boolean;
  /** The portfolio on the monitor is in dark mode, so it gives off less light. */
  pageDark: boolean;
}

export interface RoomProps {
  view: View;
  /** The page has taken over the window, so the room is hidden. */
  settled: boolean;
  mood: Mood;
  /** The thing being held up for a closer look. */
  held: string | null;
  /** Counts pushes of the chair and strums of the guitar. */
  nudges: { chair: number; guitar: number };
  onAction: (action: Action) => void;
  onMiss: () => void;
  onArrive: () => void;
  onReady: () => void;
  /** The loader has faded. Until then the camera holds still, to match its lights. */
  open: boolean;
  page: RefObject<HTMLElement | null>;
  tag: RefObject<HTMLElement | null>;
}

const NIGHTFALL = 8; // seconds
const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

// Colour of the light outside as evening falls: day, golden hour, dusk, moonlight.
const SKY: [number, Color][] = [
  [0, new Color(1, 0.98, 0.95).multiplyScalar(1.9)],
  [0.3, new Color(1, 0.72, 0.42).multiplyScalar(1.1)],
  [0.55, new Color(0.7, 0.42, 0.5).multiplyScalar(0.34)],
  [0.75, new Color(0.3, 0.36, 0.72).multiplyScalar(0.12)],
  [1, new Color(0.3, 0.42, 0.85).multiplyScalar(0.05)],
];
function sky(night: number, out: Color) {
  const i = Math.max(1, SKY.findIndex(([t]) => night <= t));
  const [[t0, a], [t1, b]] = [SKY[i - 1], SKY[i]];
  return out.lerpColors(a, b, smooth(t0, t1, night));
}

/** Fairy light bulbs and the lamp's halo, drawn as one set of soft dots. */
function useGlows() {
  return useMemo(() => {
    const spots = [...BULBS.map((p) => [p.x, p.y, p.z, 0.1, 0]), [1.575, 1.13, 0.1, 0.62, 1]];
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(spots.flatMap((s) => s.slice(0, 3))), 3));
    geometry.setAttribute("kind", new BufferAttribute(new Float32Array(spots.flatMap((s) => s.slice(3))), 2));
    const material = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      // Adds light without touching alpha, which is the window onto the page.
      premultipliedAlpha: true,
      blending: AdditiveBlending,
      uniforms: { fairy: { value: 0 }, lamp: { value: 0 }, scale: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute vec2 kind;
        uniform float fairy, lamp, scale;
        varying float vLamp, vLevel;
        void main() {
          vec4 view = modelViewMatrix * vec4(position, 1.0);
          // Pulled forward a little, so a bulb isn't cut in half by what it rests on.
          view.xyz *= 1.0 - 0.012 / max(length(view.xyz), 0.1);
          vLamp = kind.y;
          vLevel = mix(fairy, lamp, kind.y);
          gl_Position = projectionMatrix * view;
          gl_PointSize = vLevel < 0.01 ? 0.0 : max(kind.x * scale / gl_Position.w, 3.0);
        }`,
      fragmentShader: /* glsl */ `
        varying float vLamp, vLevel;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float halo = pow(max(1.0 - d, 0.0), 2.6);
          float core = smoothstep(0.17, 0.08, d) * (1.0 - vLamp);
          vec3 color = vec3(1.0, 0.62, 0.27) * halo * mix(0.42, 0.2, vLamp) + vec3(1.0, 0.9, 0.7) * core;
          gl_FragColor = vec4(color * vLevel, 0.0);
        }`,
    });
    return { geometry, material };
  }, []);
}

/** Things that lift towards the visitor when picked up: how far, and how much larger. */
function lift(part: string): { x: number; y?: number; z: number; scale: number } | null {
  if (part.startsWith("book-")) return { x: 0, z: 0.075, scale: 1 };
  if (part === "mutt-book") return { x: -0.09, y: 0.02, z: 0.1, scale: 1.1 };
  if (part === "apple-in-china") return { x: -0.05, y: 0.004, z: 0.03, scale: 1.15 };
  if (part.startsWith("photo-")) return { x: 0.09, z: 0, scale: 1.7 };
  if (part === "highlighter" || part === "keychain") return { x: 0.05, z: 0, scale: 1.25 };
  return null;
}

export function Room({ room, slow, ...props }: RoomProps & { room: RoomData; slow: boolean; onLost: () => void }) {
  const { view, settled, mood, held, nudges, onAction, onMiss } = props;
  const { gl, scene, size, invalidate } = useThree();
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const aspect = size.width / size.height;

  // Always the latest props, for code that runs outside React.
  const latest = useRef(props);
  latest.current = props;

  const uniforms = useMemo(() => createMoodUniforms(room), [room]);
  const materials = useMemo(() => room.meshes.map((m) => createRoomMaterial(m, room, uniforms)), [room, uniforms]);
  const glows = useGlows();
  // A little thicker than the wires, so they are easy to press.
  const wires = useMemo(() => STRINGS.map(({ curve }) => new TubeGeometry(curve, 90, 0.03, 5)), []);
  const rig = useMemo(() => new CameraRig(camera, settled ? "page" : view), [camera]);

  const parts = useRef<Record<string, Group | null>>({});
  const partNames = useMemo(() => [...new Set(room.meshes.filter((m) => m.pivot).map((m) => m.part))], [room]);

  const level = useRef({
    night: mood.night ? 1 : 0,
    fairy: mood.fairy ? 1 : 0,
    lamp: mood.lamp ? 1 : 0,
    page: mood.pageDark ? 0.3 : 1,
    fan: 0,
    spin: 0,
    sway: 0,
    swing: 0,
    lifted: {} as Record<string, number>,
  });
  const ready = useRef(false);
  // Pixels drawn per CSS pixel. Set straight on the renderer, just before drawing,
  // because going through React would blank the canvas for a frame.
  const sharpness = useRef({ now: 1, full: 1, least: 1, frames: 0, time: 0, warmUp: 0, rested: true, good: 0, sharpen: false });

  useEffect(() => rig.resize(aspect), [rig, aspect]);
  useEffect(() => rig.go(view), [rig, view]);
  useEffect(() => {
    if (nudges.chair) level.current.spin += 5;
  }, [nudges.chair]);
  useEffect(() => {
    if (nudges.guitar) level.current.sway = 1.6;
  }, [nudges.guitar]);
  useEffect(() => {
    if (held === "keychain") level.current.swing = 3;
  }, [held]);
  useEffect(() => invalidate());

  // More pixels than the display has, which smooths edges for less than the
  // browser's own antialiasing costs. The size stays put unless the machine
  // struggles, as every change means new buffers.
  useEffect(() => {
    const s = sharpness.current;
    const upTo = (dpr: number, pixels: number) => Math.min(dpr, Math.sqrt(pixels / (size.width * size.height)));
    const native = window.devicePixelRatio;
    s.full = slow ? 0.5 : upTo(Math.min(native * 1.4, 2.5), 4e6);
    s.least = slow ? 0.4 : upTo(native, 2.6e6);
    s.now = s.full;
    s.sharpen = false;
    s.warmUp = 2;
    invalidate();
  }, [size.width, size.height, slow, invalidate]);

  const mixer = useMemo(() => createLightMixer(gl, room, uniforms), [gl, room, uniforms]);
  useEffect(() => () => mixer?.dispose(), [mixer]);
  const lightLevels = useRef("");

  // Short on memory, the browser may take the graphics chip away.
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = () => latest.current.onLost();
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl]);

  useEffect(() => {
    let gone = false;
    gl.compileAsync(scene, camera).then(() => {
      if (gone) return;
      ready.current = true;
      invalidate();
      latest.current.onReady();
    });
    return () => {
      gone = true;
    };
  }, [gl, scene, camera, invalidate]);

  // Drag to look around, scroll or pinch to move closer.
  useEffect(() => {
    const canvas = gl.domElement;
    const pointers = new Map<number, { x: number; y: number }>();
    const spread = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const wake = () => !latest.current.settled && invalidate();
    const down = (e: PointerEvent) => pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const up = (e: PointerEvent) => pointers.delete(e.pointerId);
    const move = (e: PointerEvent) => {
      if (latest.current.settled) return;
      if (e.pointerType === "mouse" && latest.current.open) rig.pointer((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      const last = pointers.get(e.pointerId);
      if (last) {
        const before = pointers.size === 2 ? spread() : 0;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) rig.zoom((before - spread()) * 0.003);
        else rig.drag(e.clientX - last.x, e.clientY - last.y);
      }
      wake();
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      rig.zoom(Math.max(-60, Math.min(60, e.deltaY)) * 0.001);
      wake();
    };
    canvas.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    canvas.addEventListener("wheel", wheel, { passive: false });
    return () => {
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      canvas.removeEventListener("wheel", wheel);
    };
  }, [gl, rig, invalidate]);

  /** Moves everything by `dt` and says whether another frame is needed. */
  const animate = (dt: number) => {
    const l = level.current;
    const { mood: m, held: h } = latest.current;
    let busy = false;
    const towards = (key: "night" | "fairy" | "lamp" | "page" | "fan", to: number, seconds: number) => {
      if (l[key] === to) return;
      const step = dt / seconds;
      l[key] = Math.abs(to - l[key]) <= step ? to : l[key] + Math.sign(to - l[key]) * step;
      busy = true;
    };
    towards("night", m.night ? 1 : 0, NIGHTFALL);
    towards("fairy", m.fairy ? 1 : 0, 1.6);
    towards("lamp", m.lamp ? 1 : 0, 0.9);
    towards("page", m.pageDark ? 0.3 : 1, 1.2);
    towards("fan", m.fan ? 1 : 0, 3);

    // The lights come on while it is still getting dark, the lamp a little later.
    const fairy = smooth(0, 1, l.fairy) * (0.12 + 0.88 * smooth(0.25, 0.7, l.night));
    const lamp = smooth(0, 1, l.lamp) * smooth(0.5, 0.72, l.night);
    const { peaks } = room;
    sky(l.night, uniforms.day.value).multiplyScalar(peaks.day);
    uniforms.fairy.value.setScalar(peaks.fairy * 1.35 * fairy);
    uniforms.lamp.value.setScalar(peaks.lamp * lamp);
    uniforms.screen.value.setScalar(peaks.screen * l.page * (0.25 + 0.75 * l.night));
    glows.material.uniforms.fairy.value = smooth(0, 1, l.fairy) * (0.35 + 0.65 * smooth(0.2, 0.7, l.night));
    glows.material.uniforms.lamp.value = lamp;

    const p = parts.current;
    if (p.chair && Math.abs(l.spin) > 0.01) {
      p.chair.rotation.y += l.spin * dt;
      l.spin *= Math.exp(-1.1 * dt);
      busy = true;
    }
    if (p.guitar && l.sway > 0) {
      l.sway = Math.max(0, l.sway - dt);
      p.guitar.rotation.z = Math.sin(l.sway * 9) * 0.022 * l.sway;
      busy = true;
    }
    if (p.keychain && l.swing > 0) {
      l.swing = Math.max(0, l.swing - dt);
      p.keychain.rotation.x = Math.sin(l.swing * 7) * 0.12 * l.swing;
      busy = true;
    }
    for (const name of partNames) {
      const by = lift(name);
      const part = p[name];
      if (!by || !part) continue;
      const to = h === name ? 1 : 0;
      const was = l.lifted[name] ?? 0;
      if (was === to) continue;
      const v = Math.abs(to - was) < 0.002 ? to : was + (to - was) * (1 - Math.exp(-7 * dt));
      l.lifted[name] = v;
      const home = part.userData.home as [number, number, number];
      // Things on the board also drift to its middle, clear of the monitor.
      const inward = name.startsWith("photo-") ? (BOARD.z - home[2]) * 0.5 : 0;
      part.position.set(home[0] + by.x * v, home[1] + (by.y ?? 0) * v, home[2] + (by.z + inward) * v);
      part.scale.setScalar(1 + (by.scale - 1) * v);
      busy = true;
    }
    if (p.fan && l.fan > 0) p.fan.rotation.y -= 4.4 * smooth(0, 1, l.fan) * dt;
    return busy;
  };

  /** Struggling to keep up? Trade a little sharpness while things move. */
  const watchSpeed = (delta: number) => {
    const s = sharpness.current;
    if (s.rested) {
      // The gap before the first frame says nothing about speed.
      s.rested = false;
      s.frames = s.time = 0;
      return;
    }
    // Loading makes the first moments slow on any machine.
    if (s.warmUp > 0) {
      s.warmUp -= delta;
      return;
    }
    s.time += delta;
    if (++s.frames < 12 || s.time < 1) return;
    const average = s.time / s.frames;
    s.frames = s.time = 0;
    if (average > 0.028) {
      s.now = Math.max(s.least, s.now * 0.85);
      s.good = 0;
    } else if (average < 0.02 && s.now < s.full && ++s.good === 3) {
      s.now = Math.min(s.full, s.now / 0.85);
      s.good = 0;
    }
  };

  const paint = (dpr: number) => {
    if (gl.getPixelRatio() !== dpr) gl.setPixelRatio(dpr);
    const lens = Math.tan((camera.fov * Math.PI) / 360);
    glows.material.uniforms.scale.value = (size.height * dpr) / lens / 2;
    gl.render(scene, camera);
  };

  const nap = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(nap.current), []);

  // Drawing is on demand: a still room costs nothing.
  useFrame((_, delta) => {
    clearTimeout(nap.current);
    if (!ready.current) return;
    const { settled: hidden, page: pageRef, tag: tagRef, onArrive } = latest.current;
    if (hidden) return;
    const dt = Math.min(delta, 0.1);
    const busy = animate(dt);
    const moving = rig.step(dt, aspect);
    if (rig.view === "page" && rig.arrived) {
      pageRef.current!.style.transform = "";
      pageRef.current!.style.willChange = "auto";
      onArrive();
      return;
    }
    rig.place(pageRef.current!, tagRef.current, size.width, size.height);
    const levels = LAYERS.map((n) => uniforms[n].value.toArray().join()).join();
    if (levels !== lightLevels.current) {
      lightLevels.current = levels;
      uniforms.mixed.value = false;
    } else if (!uniforms.mixed.value) mixer?.mix();

    const s = sharpness.current;
    if (busy || moving) {
      s.sharpen = false;
      watchSpeed(delta);
      paint(s.now);
      invalidate();
      return;
    }
    s.rested = true;
    if (level.current.fan > 0) {
      paint(s.now);
      // Only the fan is turning: thirty frames a second is plenty.
      nap.current = setTimeout(invalidate, 30);
    } else {
      // Nothing moves, so there is time to draw it once more, properly.
      paint(s.sharpen ? s.full : s.now);
      if (!s.sharpen && s.now < s.full)
        nap.current = setTimeout(() => {
          s.sharpen = true;
          invalidate();
        }, 160);
    }
  }, 1);

  const press = (action: Action) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      // The light strings run through other things' click boxes, and win.
      if (action !== "fairy" && e.intersections.some((hit) => hit.eventObject.name === "wire")) return;
      e.stopPropagation();
      if (e.delta < 8) onAction(action);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      document.body.style.cursor = "";
    },
  });

  const draw = (indexes: number[], pivot: number[] = [0, 0, 0]) =>
    indexes.map((i) => {
      const { geometry, position: [low, span] } = room.meshes[i];
      return (
        <mesh
          key={i}
          geometry={geometry}
          material={materials[i]}
          position={[low[0] - pivot[0], low[1] - pivot[1], low[2] - pivot[2]]}
          scale={[span[0], span[1], span[2]]}
          raycast={() => null}
          frustumCulled={false}
        />
      );
    });
  const indexes = room.meshes.map((_, i) => i);
  const sheet = pageSize(aspect);
  const { x, y, z } = SCREEN.center;

  return (
    <>
      {draw(indexes.filter((i) => !room.meshes[i].pivot))}
      {partNames.map((name) => {
        const own = indexes.filter((i) => room.meshes[i].part === name);
        const pivot = room.meshes[own[0]].pivot!;
        return (
          <group
            key={name}
            ref={(g) => {
              parts.current[name] = g;
              if (g) g.userData.home = pivot;
            }}
            position={pivot}
          >
            {draw(own, pivot)}
          </group>
        );
      })}
      <points geometry={glows.geometry} material={glows.material} raycast={() => null} frustumCulled={false} />

      <group position={[x, y, z]}>
        <mesh position={[0, -0.005, -0.013]} raycast={() => null}>
          <boxGeometry args={[screenWidth(aspect) + 0.02, SCREEN.height + 0.03, 0.022]} />
          <meshBasicMaterial color="#08080a" />
        </mesh>
        {/* The page itself sits behind the canvas; this cuts the window onto it. */}
        <mesh position-z={0.0006} raycast={() => null}>
          <planeGeometry args={[sheet.width, sheet.height]} />
          <meshBasicMaterial color="#000" opacity={0} blending={NoBlending} toneMapped={false} />
        </mesh>
      </group>

      {/* Nothing in the room is tested for clicks except the light strings and these few boxes. */}
      <group onPointerMissed={(e) => view !== "room" && e.type === "click" && onMiss()}>
        {wires.map((wire, i) => (
          <mesh key={`wire${i}`} name="wire" geometry={wire} {...press("fairy")}>
            <meshBasicMaterial visible={false} />
          </mesh>
        ))}
        {SPOTS.filter((s) => (s.in ?? "room") === view).map((s, i) => (
          <mesh key={`${view}${i}`} position={s.at} {...press(s.action)}>
            <boxGeometry args={s.size} />
            <meshBasicMaterial visible={false} />
          </mesh>
        ))}
      </group>
    </>
  );
}
