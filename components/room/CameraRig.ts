import { MathUtils, Matrix4, Quaternion, Vector3, Vector4, type PerspectiveCamera } from "three";
import { SCREEN, pageSize, screenWidth } from "./layout";
import { CLOSE_UPS, type View } from "./spots";

const UP = new Vector3(0, 1, 0);
const { clamp, damp, mapLinear, degToRad } = MathUtils;
/** Starts and stops with no jolt at all: speed and acceleration are zero at both ends. */
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Moves the camera and keeps the live portfolio lined up with the monitor.
 * Plain code rather than a component, so nothing re-renders while it moves.
 */
export class CameraRig {
  view: View;
  /** How far along the current flight is; 1 when settled. */
  private flight = 1;
  private seconds = 1;
  private from = { eye: new Vector3(), turn: new Quaternion() };
  private goal = { yaw: 0, pitch: 0, zoom: 1, px: 0, py: 0 };
  private now = { yaw: 0, pitch: 0, zoom: 1, px: 0, py: 0 };
  private eye = new Vector3();
  private look = new Vector3();
  private turn = new Quaternion();
  private matrix = new Matrix4();
  private clip = new Matrix4();
  private drawn = new Matrix4();
  private point = new Vector4();

  constructor(
    private camera: PerspectiveCamera,
    view: View,
  ) {
    this.view = view;
  }

  get arrived() {
    return this.flight === 1;
  }

  resize(aspect: number) {
    const c = this.camera;
    c.near = 0.03;
    c.far = 12;
    c.aspect = aspect;
    // Tall phones need a wider lens to fit the room in.
    c.fov = clamp(mapLinear(aspect, 0.5, 1.5, 74, 50), 50, 74);
    c.updateProjectionMatrix();
    this.drawn.identity();
  }

  go(view: View) {
    if (view === this.view) return;
    this.from.eye.copy(this.camera.position);
    this.from.turn.copy(this.camera.quaternion);
    this.seconds = still() ? 0.001 : view === "page" || this.view === "page" ? 2.8 : 2;
    this.view = view;
    this.flight = 0;
    Object.assign(this.goal, { yaw: 0, pitch: 0, zoom: 1 });
  }

  drag(dx: number, dy: number) {
    const g = this.goal;
    const close = this.view !== "room";
    g.yaw = clamp(g.yaw - dx * (close ? 0.0012 : 0.002), close ? -0.28 : -0.72, close ? 0.28 : 0.42);
    g.pitch = clamp(g.pitch + dy * (close ? 0.001 : 0.0016), close ? -0.2 : -0.28, close ? 0.2 : 0.34);
  }

  zoom(amount: number) {
    this.goal.zoom = clamp(this.goal.zoom + amount, 0.58, 1.1);
  }

  pointer(x: number, y: number) {
    if (still()) return;
    this.goal.px = x;
    this.goal.py = y;
  }

  /** Where the current view wants the camera, before any flight is blended in. */
  private aim(aspect: number) {
    const n = this.now;
    if (this.view === "page") {
      // Straight on, at the distance where the page's height matches the lens.
      this.eye.copy(SCREEN.center);
      this.eye.z += pageSize(aspect).height / 2 / Math.tan(degToRad(this.camera.fov / 2));
      this.turn.identity();
      return;
    }
    let yaw: number, pitch: number, radius: number;
    if (this.view === "room") {
      // Narrow windows can't fit the whole room, so they favour the desk.
      this.look.set(clamp(mapLinear(aspect, 0.5, 1.5, -0.5, -0.08), -0.5, -0.08), 1.3, 0.7);
      yaw = 0.17;
      pitch = 0.05;
      radius = 3.05;
    } else {
      const { eye, look } = CLOSE_UPS[this.view];
      this.look.set(...look);
      this.eye.set(...eye).sub(this.look);
      radius = this.eye.length();
      yaw = Math.atan2(this.eye.x, this.eye.z);
      pitch = Math.asin(this.eye.y / radius);
    }
    yaw += n.yaw + n.px * 0.022;
    pitch += n.pitch - n.py * 0.014;
    radius *= n.zoom;
    this.eye.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    this.eye.multiplyScalar(radius).add(this.look);
    if (this.view === "room") this.eye.x = clamp(this.eye.x, -0.8, 1.15);
    this.turn.setFromRotationMatrix(this.matrix.lookAt(this.eye, this.look, UP));
  }

  /** Advances by `dt` seconds. True while there is still movement to draw. */
  step(dt: number, aspect: number) {
    const { now, goal } = this;
    let moving = false;
    for (const key of ["yaw", "pitch", "zoom", "px", "py"] as const) {
      const speed = key === "px" || key === "py" ? 2.2 : 4.5;
      now[key] = damp(now[key], goal[key], speed, dt);
      if (Math.abs(now[key] - goal[key]) > 0.0004) moving = true;
      else now[key] = goal[key];
    }
    this.aim(aspect);
    if (this.flight < 1) {
      this.flight = Math.min(1, this.flight + dt / this.seconds);
      const s = ease(this.flight);
      this.camera.position.lerpVectors(this.from.eye, this.eye, s);
      this.camera.quaternion.slerpQuaternions(this.from.turn, this.turn, s);
      moving = true;
    } else {
      this.camera.position.copy(this.eye);
      this.camera.quaternion.copy(this.turn);
    }
    this.camera.updateMatrixWorld();
    return moving;
  }

  /**
   * Gives the browser the same perspective as a CSS matrix, so the live page
   * sits on the monitor. Skipped when the camera hasn't moved.
   */
  place(page: HTMLElement, tag: HTMLElement | null, width: number, height: number) {
    this.clip.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    if (this.clip.equals(this.drawn)) {
      page.style.willChange = "auto"; // redrawn once more, crisply
      return;
    }
    this.drawn.copy(this.clip);
    const size = pageSize(width / height);
    const { x, y, z } = SCREEN.center;
    const column = (vx: number, vy: number, vz: number, vw: number) => {
      const c = this.point.set(vx, vy, vz, vw).applyMatrix4(this.clip);
      return [((c.x + c.w) / 2) * width, ((c.w - c.y) / 2) * height, c.w];
    };
    const corner = column(x - size.width / 2, y + size.height / 2, z, 1);
    // Close up on something else, the monitor can be behind the camera.
    page.style.visibility = corner[2] > 0.02 ? "visible" : "hidden";
    const right = column(size.width / width, 0, 0, 0);
    const down = column(0, -size.height / height, 0, 0);
    const k = 1 / corner[2];
    page.style.willChange = "transform";
    page.style.transform = `matrix3d(${[
      right[0] * k, right[1] * k, 0, right[2] * k,
      down[0] * k, down[1] * k, 0, down[2] * k,
      0, 0, 1, 0,
      corner[0] * k, corner[1] * k, 0, 1,
    ].join(",")})`;

    if (!tag) return;
    // The arrow tip touches the monitor's right edge, level with its upper half.
    const edge = this.point.set(x + screenWidth(width / height) / 2 + 0.03, y + 0.09, z, 1).applyMatrix4(this.clip);
    const left = clamp(((edge.x / edge.w + 1) / 2) * width, 8, width - tag.offsetWidth - 12);
    const tip = clamp(((1 - edge.y / edge.w) / 2) * height, 180, height - 100);
    tag.style.transform = `translate(${left}px, ${tip}px) translateY(-100%)`;
  }
}
