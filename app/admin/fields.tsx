"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, Upload, X } from "lucide-react";
import { Button, IconButton, inputClass } from "@/components/ui";
import { uploadImage } from "@/lib/upload";

export const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

export function MoveButtons({ index, count, name, disabled, onMove }: { index: number; count: number; name: string; disabled?: boolean; onMove: (to: number) => void }) {
  return (
    <>
      <IconButton label={`Move ${name} up`} disabled={disabled || index === 0} onClick={() => onMove(index - 1)}><ArrowUp size={15} /></IconButton>
      <IconButton label={`Move ${name} down`} disabled={disabled || index === count - 1} onClick={() => onMove(index + 1)}><ArrowDown size={15} /></IconButton>
    </>
  );
}

type Prepare = (file: File) => Promise<File>;

/** Upload from this device, or paste an address. `prepare` can change a photo before it is uploaded. */
export function AddImages({ multiple, prepare, onAdd }: { multiple?: boolean; prepare?: Prepare; onAdd: (urls: string[]) => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true);
    setError("");
    const results = await Promise.allSettled(files.map(async (f) => uploadImage(prepare ? await prepare(f) : f)));
    const urls = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    const failed = results.find((r) => r.status === "rejected");
    if (urls.length) onAdd(urls);
    if (failed) setError(failed.reason?.message ?? "Couldn’t upload. Try again.");
    setBusy(false);
  };
  const addUrl = () => {
    if (!url.trim()) return;
    onAdd([url.trim()]);
    setUrl("");
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <input
          ref={file}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml"
          multiple={multiple}
          hidden
          onChange={(e) => {
            upload([...e.target.files]);
            e.target.value = "";
          }}
        />
        <Button disabled={busy} onClick={() => file.current.click()}>
          <Upload size={14} /> {busy ? "Uploading…" : multiple ? "Upload photos" : "Upload"}
        </Button>
        <input
          aria-label="Image address"
          placeholder="or paste an image address"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            addUrl();
          }}
          className={`${inputClass} min-w-40 flex-1`}
        />
        <Button disabled={!url.trim()} onClick={addUrl}><Plus size={14} /> Add</Button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">{error}</p>}
    </div>
  );
}

export function ImageField({ label, hint, value, prepare, onChange }: { label: string; hint?: string; value?: string; prepare?: Prepare; onChange: (url: string) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      {hint && <p className="mb-2 text-xs text-gray-500 dark:text-zinc-400">{hint}</p>}
      <div className="flex items-start gap-3">
        {value && (
          <div className="relative shrink-0">
            <img src={value} alt="" className="size-16 rounded-[8px] border border-black/20 object-cover dark:border-white/20" />
            <IconButton label={`Remove ${label.toLowerCase()}`} className="absolute -top-2 -right-2 size-6! border border-black/20 bg-white dark:bg-black" onClick={() => onChange("")}><X size={12} /></IconButton>
          </div>
        )}
        <div className="flex-1"><AddImages prepare={prepare} onAdd={([url]) => onChange(url)} /></div>
      </div>
    </div>
  );
}

/** An ordered list of images, with an optional extra control for each. */
export function ImageList<T extends { src: string }>({ images, onChange, create, extra }: {
  images: T[];
  onChange: (images: T[]) => void;
  create: (src: string) => T;
  extra?: (image: T, update: (image: T) => void) => ReactNode;
}) {
  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {images.map((image, index) => (
          <li key={image.src + index} className="flex items-center gap-3 rounded-[8px] border border-black/10 p-2 dark:border-white/10">
            <img src={image.src} alt={`Photo ${index + 1}`} className="h-14 w-24 rounded-[4px] object-cover" />
            <div className="min-w-0 flex-1 text-xs text-gray-500 dark:text-zinc-400">
              {extra?.(image, (next) => onChange(images.map((old, i) => (i === index ? next : old)))) ?? (index === 0 && "Shown first")}
            </div>
            <MoveButtons index={index} count={images.length} name={`photo ${index + 1}`} onMove={(to) => onChange(move(images, index, to))} />
            <IconButton label={`Remove photo ${index + 1}`} onClick={() => onChange(images.filter((_, i) => i !== index))}><X size={15} /></IconButton>
          </li>
        ))}
      </ul>
      <AddImages multiple onAdd={(urls) => onChange([...images, ...urls.map(create)])} />
    </div>
  );
}

export function TagsField({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const added = draft.split(",").map((t) => t.trim()).filter(Boolean);
    onChange([...new Set([...tags, ...added])]);
    setDraft("");
  };
  return (
    <div role="group" aria-label="Tech stack">
      <p className="mb-1.5 text-sm font-medium">Tech stack</p>
      <div className="mb-2 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={tag} className="inline-flex items-center rounded-full border border-black/40 pl-3 text-xs font-medium dark:border-white/20">
            {tag}
            <IconButton label={`Remove ${tag}`} className="size-7!" onClick={() => onChange(tags.filter((t) => t !== tag))}><X size={12} /></IconButton>
          </span>
        ))}
      </div>
      <input
        aria-label="Add to tech stack"
        placeholder="Next.js, Tailwind CSS, then press enter"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={add}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          add();
        }}
        className={inputClass}
      />
    </div>
  );
}

export function PaletteField({ colors, onChange }: { colors: string[]; onChange: (colors: string[]) => void }) {
  const [draft, setDraft] = useState("#004f2d");
  const valid = /^#[0-9a-f]{6}$/i.test(draft);
  return (
    <div role="group" aria-label="Palette">
      <p className="mb-1.5 text-sm font-medium">Palette</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {colors.map((color) => (
          <button key={color} type="button" aria-label={`Remove ${color}`} title={`${color}, click to remove`} onClick={() => onChange(colors.filter((c) => c !== color))} className="size-10 cursor-pointer rounded-full border border-black/40 transition-transform hover:scale-110 dark:border-white/20" style={{ backgroundColor: color }} />
        ))}
      </div>
      <div className="flex gap-2">
        <input type="color" aria-label="Pick a colour" value={valid ? draft : "#000000"} onChange={(e) => setDraft(e.target.value)} className="h-10 w-12 shrink-0 cursor-pointer rounded-[8px] border border-black/20 bg-transparent p-1 dark:border-white/20" />
        <input aria-label="Colour code" value={draft} onChange={(e) => setDraft(e.target.value.trim())} className={`${inputClass} max-w-32`} />
        <Button disabled={!valid} onClick={() => onChange([...new Set([...colors, draft.toLowerCase()])])}><Plus size={14} /> Add</Button>
      </div>
    </div>
  );
}
