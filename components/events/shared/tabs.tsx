"use client";
import type { ReactNode } from "react";

/** Accessible tab list (arrow keys, roving tabindex). Looks come from className. */
export function TabList<T extends string>({ id, label, tabs, active, onChange, className }: {
  id: string; label: string; tabs: { id: T; label: ReactNode }[]; active: T; onChange: (t: T) => void; className?: string;
}) {
  function onKey(e: React.KeyboardEvent) {
    const i = tabs.findIndex((t) => t.id === active);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = tabs[(next + tabs.length) % tabs.length];
    onChange(t.id);
    document.getElementById(`${id}-tab-${t.id}`)?.focus();
  }
  return (
    <div role="tablist" aria-label={label} className={className} onKeyDown={onKey}>
      {tabs.map((t) => (
        <button key={t.id} id={`${id}-tab-${t.id}`} type="button" role="tab" aria-selected={t.id === active}
          aria-controls={`${id}-panel`} tabIndex={t.id === active ? 0 : -1} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
export const panelProps = (id: string, active: string) => ({
  id: `${id}-panel`, role: "tabpanel" as const, tabIndex: 0, "aria-labelledby": `${id}-tab-${active}`,
});
