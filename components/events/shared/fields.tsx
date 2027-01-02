"use client";
import { useId, type ReactNode } from "react";

type Base = { label: string; name: string; error?: string; hint?: string; optional?: boolean; className?: string };

/* Ids come from useId, because one page can hold several forms with the same field names. */
function Shell({ label, id, error, hint, optional, className = "", children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id} className="field-label">
        {label}
        {optional && <span className="field-opt"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-note`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-note`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}
const aria = (p: Base, id: string) => ({
  id, name: p.name,
  "aria-invalid": p.error ? true : undefined,
  "aria-describedby": p.error || p.hint ? `${id}-note` : undefined,
});

export function TextField(p: Base & { value: string; onChange: (v: string) => void; type?: string; autoComplete?: string; placeholder?: string }) {
  const id = useId();
  return (
    <Shell {...p} id={id}>
      <input {...aria(p, id)} className="field-input" type={p.type ?? "text"} autoComplete={p.autoComplete} placeholder={p.placeholder} value={p.value} onChange={(e) => p.onChange(e.target.value)} />
    </Shell>
  );
}
export function TextArea(p: Base & { value: string; onChange: (v: string) => void; rows?: number; maxLength?: number; placeholder?: string }) {
  const id = useId();
  return (
    <Shell {...p} id={id}>
      <textarea {...aria(p, id)} className="field-input" rows={p.rows ?? 3} maxLength={p.maxLength} placeholder={p.placeholder} value={p.value} onChange={(e) => p.onChange(e.target.value)} />
    </Shell>
  );
}
export function SelectField(p: Base & { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  const id = useId();
  return (
    <Shell {...p} id={id}>
      <select {...aria(p, id)} className="field-input" value={p.value} onChange={(e) => p.onChange(e.target.value)}>
        {p.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Shell>
  );
}
export function Stepper(p: Base & { value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className={`field ${p.className ?? ""}`} role="group" aria-label={p.label}>
      <span className="field-label">{p.label}</span>
      <div className="stepper">
        <button type="button" aria-label={`Fewer: ${p.label}`} disabled={p.value <= p.min} onClick={() => p.onChange(p.value - 1)}>−</button>
        <output aria-live="polite">{p.value}</output>
        <button type="button" aria-label={`More: ${p.label}`} disabled={p.value >= p.max} onClick={() => p.onChange(p.value + 1)}>+</button>
      </div>
      {p.hint && <p className="field-hint">{p.hint}</p>}
    </div>
  );
}

type Option = { value: string; label: string; note?: string };
type ChoiceBase = Base & { options: Option[] };
export function RadioGroup(p: ChoiceBase & { value: string; onChange: (v: string) => void }) {
  return <Choices {...p} type="radio" isOn={(v) => v === p.value} toggle={p.onChange} />;
}
export function CheckGroup(p: ChoiceBase & { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <Choices {...p} type="checkbox" isOn={(v) => p.value.includes(v)}
      toggle={(v) => p.onChange(p.value.includes(v) ? p.value.filter((x) => x !== v) : [...p.value, v])} />
  );
}
function Choices(p: ChoiceBase & { type: "radio" | "checkbox"; isOn: (v: string) => boolean; toggle: (v: string) => void }) {
  const id = useId();
  return (
    <fieldset className={`field ${p.className ?? ""}`} aria-describedby={p.error ? `${id}-note` : undefined}>
      <legend className="field-label">{p.label}{p.optional && <span className="field-opt"> (optional)</span>}</legend>
      <div className="choices">
        {p.options.map((o) => (
          <label key={o.value} className="choice">
            <input type={p.type} name={p.name} value={o.value} checked={p.isOn(o.value)} onChange={() => p.toggle(o.value)} />
            <span className="choice-face"><span>{o.label}</span>{o.note && <small>{o.note}</small>}</span>
          </label>
        ))}
      </div>
      {p.error && <p id={`${id}-note`} className="field-error" role="alert">{p.error}</p>}
    </fieldset>
  );
}
