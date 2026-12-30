import { Vector3 } from "three";

// Metres. x runs left to right, y up, z from the window (0) towards the door.
export const ROOM = { left: -1.8, right: 1.75, height: 2.7, front: 4.6 };

/** The wardrobe hides the left wall; this is the plane its doors sit on. */
export const WARDROBE_X = -1.3;

export const DESK_Y = 0.74;

/** The wire board, hung on the wardrobe just clear of the monitor. */
export const BOARD = { w: 0.38, h: 0.46, y: 1.13, z: 0.4 };

/** Middle of the monitor's display, which faces straight into the room. */
export const SCREEN = { center: new Vector3(-0.9, 1.06, 0.2), height: 0.34 };

/** The monitor follows the window's shape so the zoom ends on a full page. */
export const screenWidth = (aspect: number) =>
  SCREEN.height * Math.min(2, Math.max(1.6, aspect));

/** Size of the page on the display: it fills it, or sits centred when narrower. */
export function pageSize(aspect: number) {
  const width = Math.min(screenWidth(aspect), SCREEN.height * aspect);
  return { width, height: width / aspect };
}
