import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { ExternalLink, ImagePlus, Link2, Music, Pause, Play, X } from "lucide-react";
import { Button, IconButton, inputClass } from "@/components/ui";
import { uploadImage } from "@/lib/upload";
import { createJournalUpload, deleteJournalPhoto } from "./actions";
import type { Scrap } from "./model";

type Song = Omit<Extract<Scrap, { type: "song" }>, "id" | "type">;

/** The address in some text, if the text is nothing but an address. */
const asLink = (text: string) => {
  const value = text.trim();
  if (/^https?:\/\/\S+$/i.test(value) && URL.canParse(value)) return value;
  if (/^(www\.)?[\w-]+(\.[\w-]+)*\.[a-z]{2,}(\/\S*)?$/i.test(value) && /^www\.|\//i.test(value)) return `https://${value}`;
  return null;
};
const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

const muted = "text-gray-500 dark:text-zinc-400";
const card = "relative flex overflow-hidden rounded-[8px] border border-black/20 dark:border-white/20";

/** Hides itself when the picture can't be loaded. */
function Thumb({ src, className }: { src?: string; className: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return null;
  return <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} className={className} />;
}

function SongSearch({ onPick }: { onPick: (song: Song) => void }) {
  const [query, setQuery] = useState("");
  const [songs, setSongs] = useState<Song[]>([]);
  const [state, setState] = useState<"idle" | "searching" | "done" | "failed">("idle");

  useEffect(() => {
    if (query.trim().length < 2) {
      setSongs([]);
      setState("idle");
      return;
    }
    setState("searching");
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/life/songs?q=${encodeURIComponent(query)}`, { signal: abort.signal });
        if (!response.ok) throw new Error("Search failed");
        setSongs(await response.json());
        setState("done");
      } catch {
        if (!abort.signal.aborted) setState("failed");
      }
    }, 400);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query]);

  return (
    <div className="mt-2">
      <input
        autoFocus
        aria-label="Search for a song"
        placeholder="Song or artist"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        className={inputClass}
      />
      <p role="status" className={`mt-2 text-xs empty:hidden ${muted}`}>
        {state === "searching" && "Searching…"}
        {state === "failed" && "Couldn’t search right now. Try again in a moment."}
        {state === "done" && !songs.length && "No songs found."}
      </p>
      {songs.length > 0 && (
        <ul className="custom-scrollbar mt-1 max-h-60 overflow-y-auto">
          {songs.map((song) => (
            <li key={song.url}>
              <button type="button" onClick={() => onPick(song)} className="flex w-full cursor-pointer items-center gap-3 rounded-[8px] p-1.5 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5">
                <Thumb src={song.image} className="size-10 rounded-[4px] object-cover" />
                <span className="min-w-0">
                  <span className="block truncate text-sm">{song.title}</span>
                  <span className={`block truncate text-xs ${muted}`}>{song.artist}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface ScrapsProps {
  note: string;
  scraps: Scrap[];
  onNote: (note: string) => void;
  /** Takes a function, so a slow upload never overwrites newer edits. */
  onScraps: (change: (scraps: Scrap[]) => Scrap[]) => void;
}

/** A note plus any photos, links and songs. Pasting a link or photo attaches it. */
export function Scraps({ note, scraps, onNote, onScraps }: ScrapsProps) {
  const file = useRef<HTMLInputElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [panel, setPanel] = useState<"link" | "song" | null>(null);
  const [draft, setDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState<string[]>([]);
  const [playing, setPlaying] = useState("");
  const [error, setError] = useState("");

  const addPhotos = async (files: File[]) => {
    if (!files.length) return;
    setUploading(true);
    setError("");
    const results = await Promise.allSettled(files.map((f) => uploadImage(f, createJournalUpload)));
    const added = results.flatMap((r) =>
      r.status === "fulfilled" ? [{ id: crypto.randomUUID(), type: "photo" as const, src: r.value }] : [],
    );
    if (added.length) onScraps((old) => [...old, ...added]);
    const failed = results.find((r) => r.status === "rejected");
    if (failed) setError(failed.reason?.message ?? "Couldn’t upload. Try again.");
    setUploading(false);
  };

  // The card appears at once and fills in when the preview arrives.
  const addLink = async (url: string) => {
    const id = crypto.randomUUID();
    onScraps((old) => [...old, { id, type: "link", url }]);
    setLoading((old) => [...old, id]);
    try {
      const response = await fetch(`/life/preview?url=${encodeURIComponent(url)}`);
      if (response.ok) {
        const preview = await response.json();
        onScraps((old) => old.map((s) => (s.id === id ? { ...s, ...preview } : s)));
      }
    } catch {
      // The plain link stays.
    }
    setLoading((old) => old.filter((x) => x !== id));
  };

  const remove = (scrap: Scrap) => {
    if (scrap.type === "photo") {
      if (!confirm("Remove this photo? It will be deleted.")) return;
      deleteJournalPhoto(scrap.src).catch(() => {});
    }
    onScraps((old) => old.filter((s) => s.id !== scrap.id));
  };

  const onPaste = (e: ClipboardEvent) => {
    const images = [...e.clipboardData.files].filter((f) => f.type.startsWith("image/"));
    const link = asLink(e.clipboardData.getData("text"));
    if (!images.length && !link) return;
    e.preventDefault();
    if (images.length) addPhotos(images);
    else addLink(link);
  };
  const submitDraft = () => {
    const link = asLink(draft) ?? asLink(`https://${draft.trim()}`);
    if (!link) return setError("That doesn’t look like a link.");
    setError("");
    addLink(link);
    setDraft("");
    setPanel(null);
  };
  const onNoteKey = (e: KeyboardEvent) => {
    const link = e.key === "Enter" && asLink(note);
    if (!link) return;
    addLink(link);
    onNote("");
  };

  const toggle = (song: Extract<Scrap, { type: "song" }>) => {
    if (playing === song.id) {
      audio.current.pause();
      return;
    }
    audio.current.src = song.audio;
    audio.current.play().then(() => setPlaying(song.id), () => setError("Couldn’t play that preview."));
  };

  const removeButton = (scrap: Scrap, name: string) => (
    <IconButton label={`Remove ${name}`} onClick={() => remove(scrap)} className="absolute! top-1.5 right-1.5 size-6! rounded-full! bg-white/90! text-black! shadow"><X size={12} /></IconButton>
  );

  return (
    <div role="group" aria-label="A scrap to paste in">
      <p className="mb-1.5 text-sm font-medium">A scrap to paste in</p>

      {scraps.length > 0 && (
        <ul className="mb-3 grid grid-cols-2 gap-3">
          {scraps.map((scrap) => {
            if (scrap.type === "photo") {
              return (
                <li key={scrap.id} className={`${card} aspect-4/3`}>
                  <a href={scrap.src} target="_blank" rel="noreferrer" className="block size-full"><img src={scrap.src} alt="Photo from this day" className="size-full object-cover" /></a>
                  {removeButton(scrap, "photo")}
                </li>
              );
            }
            if (scrap.type === "song") {
              const isPlaying = playing === scrap.id;
              return (
                <li key={scrap.id} className={`${card} col-span-2 items-center gap-3 p-2 pr-10`}>
                  <Thumb src={scrap.image} className="size-14 rounded-[4px] object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{scrap.title}</p>
                    <p className={`truncate text-xs ${muted}`}>{scrap.artist}</p>
                  </div>
                  {scrap.audio && (
                    <IconButton label={isPlaying ? "Pause" : `Play a preview of ${scrap.title}`} onClick={() => toggle(scrap)} className="rounded-full! bg-accent text-white! hover:bg-accent!">
                      {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                    </IconButton>
                  )}
                  <a href={scrap.url} target="_blank" rel="noreferrer" aria-label="Open in Apple Music" title="Open in Apple Music" className={`p-1.5 ${muted}`}><ExternalLink size={15} /></a>
                  {removeButton(scrap, scrap.title)}
                </li>
              );
            }
            const busy = loading.includes(scrap.id);
            return (
              <li key={scrap.id} className={`${card} col-span-2`}>
                <a href={scrap.url} target="_blank" rel="noreferrer" className="flex min-w-0 flex-1 transition-colors hover:bg-black/5 dark:hover:bg-white/5">
                  <Thumb key={scrap.image} src={scrap.image} className="w-28 shrink-0 self-stretch object-cover" />
                  <span className="min-w-0 flex-1 p-3 pr-9">
                    <span className={`block truncate text-xs ${muted}`}>{scrap.site || hostOf(scrap.url)}</span>
                    <span className="mt-0.5 line-clamp-2 text-sm font-medium break-words">{busy ? "Fetching preview…" : scrap.title || scrap.url}</span>
                    {scrap.description && <span className={`mt-0.5 line-clamp-2 text-xs ${muted}`}>{scrap.description}</span>}
                  </span>
                </a>
                {removeButton(scrap, "link")}
              </li>
            );
          })}
        </ul>
      )}

      <input
        aria-label="Scrap note"
        placeholder="An overheard line, or paste a link or photo"
        value={note}
        onChange={(e) => onNote(e.target.value)}
        onPaste={onPaste}
        onKeyDown={onNoteKey}
        className={inputClass}
      />
      <div className="mt-2 flex flex-wrap gap-2">
        <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => { addPhotos([...e.target.files]); e.target.value = ""; }} />
        <Button disabled={uploading} onClick={() => file.current.click()}><ImagePlus size={14} /> {uploading ? "Uploading…" : "Photo"}</Button>
        <Button aria-expanded={panel === "link"} onClick={() => setPanel(panel === "link" ? null : "link")}><Link2 size={14} /> Link</Button>
        <Button aria-expanded={panel === "song"} onClick={() => setPanel(panel === "song" ? null : "song")}><Music size={14} /> Song</Button>
      </div>
      {panel === "link" && (
        <div className="mt-2 flex gap-2">
          <input autoFocus aria-label="Link address" inputMode="url" placeholder="https://" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submitDraft(); } }} className={inputClass} />
          <Button primary disabled={!draft.trim()} onClick={submitDraft}>Attach</Button>
        </div>
      )}
      {panel === "song" && (
        <SongSearch onPick={(song) => {
          onScraps((old) => [...old, { ...song, id: crypto.randomUUID(), type: "song" }]);
          setPanel(null);
        }} />
      )}
      {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">{error}</p>}
      <audio ref={audio} onPause={() => setPlaying("")} onEnded={() => setPlaying("")} />
    </div>
  );
}
