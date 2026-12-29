import { useEffect, useRef, useState } from "react";
import type { Docs } from "./model";
import { isTestId, realView } from "./testMode";

const LOCAL_KEY = "p27";
// Muse can add entries while the planner is open, so look for them this often.
const REFRESH = 20_000;

const readLocal = (): Docs => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY)) ?? {};
  } catch {
    return {};
  }
};

const put = (id: string, data: unknown, keepalive = false) =>
  fetch("/life/data", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, data }),
    keepalive,
  });

/** Loads every record, saves edits as you make them, and retries failed saves. */
export function usePlanner() {
  const [docs, setDocs] = useState<Docs | null>(null);
  const [status, setStatus] = useState("Opening your journal…");
  const live = useRef({
    docs: null as Docs | null,
    synced: false,
    edits: 0,
    // An id stays here until its save succeeds, so a refresh never overwrites it.
    writing: new Set<Promise<void>>(),
    unsaved: new Map<string, ReturnType<typeof setTimeout>>(),
  }).current;

  const show = (next: Docs) => {
    live.docs = next;
    setDocs(next);
  };

  const save = async (id: string, keepalive: boolean) => {
    const timer = live.unsaved.get(id);
    try {
      if (live.synced) {
        const response = await put(id, live.docs[id], keepalive);
        if (response.status === 401) {
          setStatus("Signed out. Copy anything unsaved, then reload");
          return;
        }
        if (!response.ok) throw new Error("Save failed");
      } else {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(live.docs));
      }
      if (live.unsaved.get(id) === timer) live.unsaved.delete(id);
      if (!live.unsaved.size) setStatus(live.synced ? "Saved" : "Saved on this device only");
    } catch {
      setStatus("Couldn’t save. Will retry when you’re back online");
    }
  };

  const write = (id: string, keepalive = false) => {
    const saving = save(id, keepalive).finally(() => live.writing.delete(saving));
    live.writing.add(saving);
  };

  /** Deletes everything saved in test mode. Resolves to whether it worked. */
  const clearTests = async () => {
    for (const [id, timer] of live.unsaved) {
      if (!isTestId(id)) continue;
      clearTimeout(timer);
      live.unsaved.delete(id);
    }
    // A save still on its way would bring its entry back.
    await Promise.all(live.writing);
    if (live.synced) {
      const response = await fetch("/life/data", { method: "DELETE" }).catch(() => null);
      if (!response?.ok) return false;
    }
    live.edits++;
    show(realView(live.docs));
    if (!live.synced) localStorage.setItem(LOCAL_KEY, JSON.stringify(live.docs));
    return true;
  };

  /** Pass a function to build on the latest value, for work that finishes later. */
  const update = (id: string, value: unknown) => {
    if (!live.docs) return;
    const data = typeof value === "function" ? value(live.docs[id]) : value;
    live.edits++;
    show({ ...live.docs, [id]: data });
    setStatus("Saving…");
    clearTimeout(live.unsaved.get(id));
    live.unsaved.set(id, setTimeout(() => write(id), 600));
  };

  useEffect(() => {
    const flush = (keepalive = false) => {
      for (const [id, timer] of live.unsaved) {
        clearTimeout(timer);
        write(id, keepalive);
      }
    };

    const load = async () => {
      const editsBefore = live.edits;
      try {
        const response = await fetch("/life/data", { cache: "no-store" });
        if (response.status === 401) return location.reload();
        if (!response.ok) throw new Error("Load failed");
        const result = await response.json();
        if (live.docs && (live.edits !== editsBefore || live.unsaved.size)) return;
        const local = readLocal();
        if (!result.synced) {
          if (!live.docs) show(local);
          setStatus("Saving on this device only");
          return;
        }
        live.synced = true;
        // Days saved on this device before the database existed.
        const missing = Object.keys(local).filter((id) => !(id in result.data));
        show({ ...Object.fromEntries(missing.map((id) => [id, local[id]])), ...result.data });
        const uploads = await Promise.all(missing.map((id) => put(id, local[id])));
        if (uploads.every((upload) => upload.ok)) localStorage.removeItem(LOCAL_KEY);
        if (!live.unsaved.size) setStatus("Synced");
      } catch {
        if (!live.docs) setStatus("Couldn’t load your journal. Reload to try again");
      }
    };

    const onVisibility = () => {
      if (document.hidden) flush(true);
      else if (live.unsaved.size) flush();
      else if (live.synced) load();
    };
    const onOnline = () => flush();
    const refresh = () => {
      if (!document.hidden && live.synced && !live.unsaved.size) load();
    };

    load();
    const timer = setInterval(refresh, REFRESH);
    addEventListener("focus", refresh);
    addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(timer);
      removeEventListener("focus", refresh);
      removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return { docs, status, update, clearTests };
}
