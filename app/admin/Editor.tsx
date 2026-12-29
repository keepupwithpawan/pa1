"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { ArrowLeft, Eye } from "lucide-react";
import { Button, Window } from "@/components/ui";

/** Shared frame for editing a draft: back, preview, save and unsaved warnings. */
export function Editor<T>({ name, initial, save, onClose, preview, children }: {
  name: string;
  initial: T;
  save: (draft: T) => Promise<{ error?: string }>;
  onClose: () => void;
  preview: (draft: T, close: () => void) => ReactNode;
  children: (draft: T, patch: (value: Partial<T>) => void) => ReactNode;
}) {
  const [draft, setDraft] = useState(initial);
  const [previewing, setPreviewing] = useState(false);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();
  const dirty = draft !== initial;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const submit = () =>
    startSaving(async () => {
      try {
        const result = await save(draft);
        if (result.error) setError(result.error);
        else onClose();
      } catch {
        setError("Couldn’t reach the server. Check your connection and try again.");
      }
    });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <Button onClick={() => (!dirty || confirm("Leave without saving your changes?")) && onClose()}><ArrowLeft size={14} /> Back</Button>
        <Button onClick={() => setPreviewing(true)}><Eye size={14} /> Preview</Button>
      </div>
      <Window name={name}>
        <div className="space-y-6">
          {children(draft, (value) => {
            setError("");
            setDraft((old) => ({ ...old, ...value }));
          })}
        </div>
        <div className="mt-8 flex items-center justify-end gap-4 border-t border-black/10 pt-4 dark:border-white/10">
          {error && <p role="alert" className="flex-1 text-sm text-red-700 dark:text-red-400">{error}</p>}
          <Button primary disabled={saving} onClick={submit}>{saving ? "Saving…" : "Save and publish"}</Button>
        </div>
      </Window>
      {previewing && preview(draft, () => setPreviewing(false))}
    </div>
  );
}
