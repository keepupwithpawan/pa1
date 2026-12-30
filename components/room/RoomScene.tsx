"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AgXToneMapping } from "three";
import { Room, type RoomProps } from "./Room";
import { loadRoom, type RoomData } from "./loadRoom";

/** True when the computer draws without a graphics card, about as slow as it gets. */
function drawsInSoftware() {
  const gl = document.createElement("canvas").getContext("webgl2");
  const info = gl?.getExtension("WEBGL_debug_renderer_info");
  const name = info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return /swiftshader|llvmpipe|softpipe|basic render/i.test(name);
}

interface Props extends RoomProps {
  onProgress: (done: number) => void;
  onError: () => void;
}

export default function RoomScene({ onProgress, onError, ...props }: Props) {
  const [room, setRoom] = useState<RoomData>();
  const [slow] = useState(drawsInSoftware);
  useEffect(() => {
    let gone = false;
    loadRoom((done) => !gone && onProgress(done)).then(
      (loaded) => !gone && setRoom(loaded),
      (error) => {
        console.error(error);
        if (!gone) onError();
      },
    );
    return () => {
      gone = true;
    };
  }, []);
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={1}
      gl={{ antialias: false, alpha: true, toneMapping: AgXToneMapping, toneMappingExposure: 1.5 }}
      onCreated={({ gl }) => {
        gl.toneMapping = AgXToneMapping;
      }}
      style={{ touchAction: "none" }}
    >
      {room && <Room room={room} slow={slow} onLost={onError} {...props} />}
    </Canvas>
  );
}
