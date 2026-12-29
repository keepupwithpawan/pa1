"use client";

import type { ComponentProps, ReactNode } from "react";
import { motion } from "framer-motion";
import { Moon, Sun, type LucideIcon } from "lucide-react";

// The portfolio's look (serif italics, window cards, dock) for the private pages.

const cx = (...classes: (string | false | undefined)[]) =>
  classes.filter(Boolean).join(" ");

export function Shell({ isDark, children }: { isDark: boolean; children: ReactNode }) {
  return (
    <div className={isDark ? "dark" : ""} style={{ colorScheme: isDark ? "dark" : "light" }}>
      <div className="min-h-dvh bg-white font-sans text-black transition-colors duration-500 dark:bg-[#0a0a0a] dark:text-white">
        <main className="mx-auto w-full max-w-5xl px-4 pt-10 pb-32 md:px-8 md:pt-16">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageTitle({ pill, title, children }: { pill?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-10 flex flex-col items-center gap-4 text-center">
      {pill && (
        <p role="status" className="rounded-full border border-black/40 px-4 py-1.5 text-[13px] font-medium dark:border-white/20 dark:text-white/70">
          {pill}
        </p>
      )}
      <h1 className="font-serif text-4xl italic tracking-wide md:text-5xl xl:text-6xl">{title}</h1>
      {children && (
        <div className="max-w-xl font-light leading-relaxed text-gray-500 dark:text-gray-400">{children}</div>
      )}
    </header>
  );
}

export function Window({ name, action, className, color, children }: { name: string; /** A coloured edge along the top. */ color?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cx("overflow-hidden rounded-[8px] border border-black/20 bg-white shadow-md dark:border-white/20 dark:bg-[#111]", className)} style={color && { borderTop: `4px solid ${color}` }}>
      <div className="relative flex h-10 items-center justify-end border-b border-gray-100 bg-gray-50/50 px-3 dark:border-white/10 dark:bg-zinc-900/50">
        <h2 className="pointer-events-none absolute inset-x-0 text-center text-[11px] font-medium tracking-tight dark:text-zinc-400">
          {name}
        </h2>
        <div className="relative">{action}</div>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export const Label = ({ children }: { children: ReactNode }) => (
  <h3 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-accent dark:text-[#8fe0b6]">
    {children}
  </h3>
);

export const inputClass =
  "w-full rounded-[8px] border border-black/20 bg-transparent px-3 py-2 text-base outline-none placeholder:text-gray-400 focus:border-accent focus:ring-1 focus:ring-accent disabled:opacity-50 md:text-sm dark:border-white/20 dark:placeholder:text-zinc-500 dark:focus:border-[#8fe0b6] dark:focus:ring-[#8fe0b6]";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-gray-500 dark:text-zinc-400">{hint}</span>}
    </label>
  );
}

export function Button({ primary, className, ...props }: ComponentProps<"button"> & { primary?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      className={cx(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border px-4 py-1.5 text-[13px] font-medium transition active:scale-95 disabled:pointer-events-none disabled:opacity-40",
        primary
          ? "border-accent bg-accent text-white hover:opacity-80"
          : "border-black/30 hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10",
        className,
      )}
    />
  );
}

/** A small icon-only button. The label is required because there's no text. */
export function IconButton({ label, className, ...props }: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={cx(
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-black/5 hover:text-black disabled:pointer-events-none disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white",
        className,
      )}
    />
  );
}

export function Bar({ value, max, label, color }: { value: number; max: number; label: string; color?: string }) {
  const percent = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className="h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
    >
      <motion.div
        className="h-full rounded-full bg-accent dark:bg-[#8fe0b6]"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
      />
    </div>
  );
}

export interface DockTab {
  id: string;
  label: string;
  icon: LucideIcon;
}

const dockItem =
  "group relative flex size-10 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-black/5 md:size-12 dark:hover:bg-white/10";

const Tooltip = ({ children }: { children: ReactNode }) => (
  <span className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/80 px-3 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-white dark:text-black">
    {children}
  </span>
);

export function TabDock({ tabs, active, onSelect, link, isDark, toggleTheme }: {
  tabs: DockTab[];
  active: string;
  onSelect: (id: string) => void;
  link: DockTab;
  isDark: boolean;
  toggleTheme: () => void;
}) {
  const ThemeIcon = isDark ? Sun : Moon;
  const themeLabel = isDark ? "Light Mode" : "Dark Mode";
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center md:bottom-6">
      <motion.nav
        aria-label="Sections"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="pointer-events-auto flex items-center gap-1 rounded-[16px] border border-black/20 bg-white/60 p-1.5 shadow-2xl backdrop-blur-xl dark:border-white/20 dark:bg-black/50"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <motion.button
            key={id}
            type="button"
            aria-label={label}
            aria-current={active === id ? "page" : undefined}
            whileHover={{ scale: 1.15, y: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(id)}
            className={dockItem}
          >
            <Icon size={18} strokeWidth={active === id ? 2.4 : 1.6} />
            {active === id && <span className="absolute bottom-1 size-1 rounded-full bg-black dark:bg-white" />}
            <Tooltip>{label}</Tooltip>
          </motion.button>
        ))}
        <span className="mx-1 h-8 w-px bg-black/10 dark:bg-white/10" />
        <a href={link.id} aria-label={link.label} className={dockItem}>
          <link.icon size={16} />
          <Tooltip>{link.label}</Tooltip>
        </a>
        <button type="button" aria-label={themeLabel} onClick={toggleTheme} className={dockItem}>
          <ThemeIcon size={16} />
          <Tooltip>{themeLabel}</Tooltip>
        </button>
      </motion.nav>
    </div>
  );
}
