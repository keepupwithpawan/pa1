"use client";
import Link from "next/link";
import { useRef } from "react";
import type { NavItem } from "@/data/events/types";

/** Small return link for agency visitors. */
export function DemoLink() {
  return (
    <Link href="/events#demos" prefetch={false} className="demo-link">
      <span aria-hidden="true">←</span> Demo by Pawan
    </Link>
  );
}

/** Full-screen section menu for phones. Themed per route via tokens. */
export function MobileMenu({ items, label = "Menu" }: { items: NavItem[]; label?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="menu-btn" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} className="menu-dialog" aria-label="Sections">
        <button type="button" className="menu-btn menu-close" onClick={() => ref.current?.close()}>Close</button>
        <nav>
          <ul>
            {items.map((n) => (
              <li key={n.href}><a href={n.href} onClick={() => ref.current?.close()}>{n.label}</a></li>
            ))}
          </ul>
        </nav>
      </dialog>
    </>
  );
}
