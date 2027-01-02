"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Img } from "@/data/events/types";

/** Returns an `open(i)` function and the dialog element to render once. */
export function useLightbox(images: (Img & { caption?: string })[]) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState<number | null>(null);
  const open = (n: number) => { setI(n); ref.current?.showModal(); };
  const step = (d: number) => setI((v) => ((v ?? 0) + d + images.length) % images.length);
  const img = i === null ? null : images[i];
  const dialog = (
    <dialog ref={ref} className="lightbox" aria-label="Photo viewer" onClose={() => setI(null)}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
      {img && (
        <figure>
          <div className="lightbox-frame"><Image key={img.src} src={img.src} alt={img.alt} fill sizes="100vw" quality={82} className="object-contain" /></div>
          <figcaption aria-live="polite">{img.caption ?? img.alt}</figcaption>
          <div className="lightbox-bar">
            <button type="button" onClick={() => step(-1)}>Previous</button>
            <span>{(i ?? 0) + 1} of {images.length}</span>
            <button type="button" onClick={() => step(1)}>Next</button>
            <button type="button" onClick={() => ref.current?.close()}>Close</button>
          </div>
        </figure>
      )}
    </dialog>
  );
  return { open, dialog };
}
