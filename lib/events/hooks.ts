"use client";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

/* ---------- Countdown ---------- */
const tick = (cb: () => void) => {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
};
/** null until hydrated, so server and client markup match. */
export function useCountdown(target: string) {
  const now = useSyncExternalStore(tick, () => Math.floor(Date.now() / 1000), () => null);
  if (now === null) return null;
  const s = Math.max(0, Math.floor(new Date(target).getTime() / 1000) - now);
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60, done: s === 0 };
}

/* ---------- localStorage as a store ---------- */
const memory = new Map<string, string>();
const EVT = "foh-storage";
function read(key: string) {
  try { return localStorage.getItem(key); } catch { return memory.get(key) ?? null; }
}
function write(key: string, v: string | null) {
  try {
    if (v === null) localStorage.removeItem(key);
    else localStorage.setItem(key, v);
  } catch {
    if (v === null) memory.delete(key);
    else memory.set(key, v);
  }
  window.dispatchEvent(new Event(EVT));
}
const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
};
export function useStored<T>(key: string): [T | null, (v: T | null) => void] {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
  const value = useMemo(() => {
    if (!raw) return null;
    try { return JSON.parse(raw) as T; } catch { return null; }
  }, [raw]);
  const set = useCallback((v: T | null) => write(key, v === null ? null : JSON.stringify(v)), [key]);
  return [value, set];
}

/* ---------- Demo forms ---------- */
export type Errors<V> = Partial<Record<keyof V, string>>;
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

/** Validates, pretends to send, keeps the answer in localStorage, moves focus to the confirmation (`${key}-done`). */
export function useDemoForm<V extends Record<string, unknown>, R>(opts: {
  key: string; initial: V; validate: (v: V) => Errors<V>; toResult: (v: V) => R;
}) {
  const [values, setValues] = useState(opts.initial);
  const [errors, setErrors] = useState<Errors<V>>({});
  const [pending, setPending] = useState(false);
  const [result, setResult] = useStored<R>(opts.key);

  function set<K extends keyof V>(name: K, value: V[K]) {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  }
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const found = opts.validate(values);
    setErrors(found);
    const first = Object.keys(opts.initial).find((k) => found[k as keyof V]);
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setPending(true);
    setTimeout(() => {
      setResult(opts.toResult(values));
      setPending(false);
      setTimeout(() => document.getElementById(`${opts.key}-done`)?.focus(), 60);
    }, 650);
  }
  const reset = () => { setResult(null); setErrors({}); };
  return { values, set, setValues, errors, submit, pending, result, reset };
}
