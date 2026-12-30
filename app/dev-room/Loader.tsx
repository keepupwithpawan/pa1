"use client";

import dynamic from "next/dynamic";

// The model paints its textures on a canvas, so it can't be built on the server.
export const ExportRoom = dynamic(
  () => import("@/components/room/model/ExportRoom").then((m) => m.ExportRoom),
  { ssr: false },
);
