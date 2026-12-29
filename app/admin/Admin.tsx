"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Archive, ArchiveRestore, BookOpen, FolderOpen, HeartPulse, Pencil, Plus, Trash2, UserRound } from "lucide-react";
import { logout } from "@/app/session";
import { Button, Field, IconButton, PageTitle, Shell, TabDock, Window, inputClass } from "@/components/ui";
import { useTheme } from "@/lib/useTheme";
import type { MagazinePage, Project, SiteSettings } from "@/types";
import { importStarterContent, remove, reorder, saveSettings, setArchived } from "./actions";
import { MoveButtons, move } from "./fields";
import { PageEditor, newPage, pageName } from "./PageEditor";
import { ProjectEditor, newProject } from "./ProjectEditor";

const TABS = [
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "magazine", label: "Magazine", icon: BookOpen },
  { id: "site", label: "Name and links", icon: UserRound },
];

interface AdminProps {
  ready: boolean;
  projects: Project[];
  pages: MagazinePage[];
  settings: SiteSettings;
}

type Run = (action: () => Promise<{ error?: string }>, done?: string) => void;
type Row = { id: string; name: string; detail: string; image?: string; archived?: boolean };

function RowList({ table, rows, busy, run, onEdit }: { table: "projects" | "magazine_pages"; rows: Row[]; busy: boolean; run: Run; onEdit: (id: string) => void }) {
  const live = rows.filter((r) => !r.archived);
  const archived = rows.filter((r) => r.archived);

  const item = (row: Row, index: number) => (
    <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-black/10 py-3 last:border-0 dark:border-white/10">
      {row.image && <img src={row.image} alt="" className="size-11 rounded-lg object-cover" />}
      <div className="min-w-40 flex-1">
        <p className="line-clamp-1 font-medium">{row.name}</p>
        <p className="line-clamp-1 text-sm text-gray-500 dark:text-zinc-400">{row.detail}</p>
      </div>
      <div className="flex">
        {!row.archived && (
          <MoveButtons
            index={index}
            count={live.length}
            name={row.name}
            disabled={busy}
            onMove={(to) => run(() => reorder(table, [...move(live, index, to), ...archived].map((r) => r.id)), "Order saved")}
          />
        )}
        <IconButton label={`Edit ${row.name}`} disabled={busy} onClick={() => onEdit(row.id)}><Pencil size={15} /></IconButton>
        <IconButton
          label={row.archived ? `Show ${row.name} on the site` : `Archive ${row.name}`}
          disabled={busy}
          onClick={() => run(() => setArchived(table, row.id, !row.archived), row.archived ? "Back on the site" : "Archived")}
        >
          {row.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
        </IconButton>
        {row.archived && (
          <IconButton label={`Delete ${row.name} forever`} disabled={busy} onClick={() => confirm(`Delete “${row.name}” forever? This can’t be undone.`) && run(() => remove(table, row.id), "Deleted")}><Trash2 size={15} /></IconButton>
        )}
      </div>
    </li>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Window name="on-the-site">
        {live.length ? <ul className="-my-3">{live.map(item)}</ul> : <p className="text-sm text-gray-500 dark:text-zinc-400">Nothing is showing on the site.</p>}
      </Window>
      {archived.length > 0 && <Window name="archive"><ul className="-my-3">{archived.map(item)}</ul></Window>}
    </div>
  );
}

function SettingsForm({ settings, busy, run }: { settings: SiteSettings; busy: boolean; run: Run }) {
  const [draft, setDraft] = useState(settings);
  const field = (key: keyof SiteSettings, label: string, hint?: string) => (
    <Field label={label} hint={hint}>
      <input required className={inputClass} value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
    </Field>
  );
  return (
    <Window name="site.txt" className="mx-auto max-w-2xl">
      <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); run(() => saveSettings(draft), "Saved"); }}>
        {field("name", "Name")}
        {field("tagline", "Line under your name")}
        {field("resumeUrl", "Resume link", "Opens from the dock.")}
        <div className="flex justify-between">
          <Button onClick={() => logout()}>Sign out</Button>
          <Button primary type="submit" disabled={busy}>Save and publish</Button>
        </div>
      </form>
    </Window>
  );
}

const Setup = ({ children }: { children: ReactNode }) => (
  <Window name="setup.txt" className="mx-auto max-w-xl"><div className="space-y-4 leading-relaxed">{children}</div></Window>
);

export function Admin({ ready, projects, pages, settings }: AdminProps) {
  const [isDark, toggleTheme] = useTheme();
  const [tab, setTab] = useState("projects");
  const [project, setProject] = useState<Project>(null);
  const [page, setPage] = useState<MagazinePage>(null);
  const [message, setMessage] = useState("");
  const [busy, start] = useTransition();
  const editing = project || page;

  const run: Run = (action, done = "Saved") =>
    start(async () => {
      try {
        const { error } = await action();
        setMessage(error ?? done);
      } catch {
        setMessage("Couldn’t reach the server. Try again.");
      }
    });

  const select = (id: string) => {
    if (editing && !confirm("Leave without saving your changes?")) return;
    setProject(null);
    setPage(null);
    setMessage("");
    setTab(id);
  };

  const pill = busy ? "Working…" : message || (ready ? "Changes go live when you save" : "Not connected yet");

  const body = () => {
    if (!ready) {
      return (
        <Setup>
          <p>The site is showing its built-in content. To edit it here, connect Supabase:</p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Create a project at supabase.com.</li>
            <li>Open its SQL Editor and run the contents of <strong>supabase/schema.sql</strong>.</li>
            <li>Set <strong>SUPABASE_URL</strong> and <strong>SUPABASE_SECRET_KEY</strong> in .env.local and in Vercel, then restart or redeploy.</li>
          </ol>
        </Setup>
      );
    }
    if (!projects.length || !pages.length) {
      return (
        <Setup>
          <p>The database is connected but has no {projects.length ? "magazine pages" : "projects"} yet. Copy in what the site shows today, then edit from there.</p>
          <Button primary disabled={busy} onClick={() => run(importStarterContent, "Imported")}>Import current content</Button>
        </Setup>
      );
    }
    if (project) return <ProjectEditor key={project.id} project={project} isDark={isDark} onClose={() => setProject(null)} />;
    if (page) return <PageEditor key={page.id} page={page} onClose={() => setPage(null)} />;
    if (tab === "site") return <SettingsForm settings={settings} busy={busy} run={run} />;
    if (tab === "magazine") {
      return (
        <>
          <div className="mb-6 flex justify-center gap-2">
            <Button primary onClick={() => setPage(newPage("article"))}><Plus size={14} /> Article page</Button>
            <Button primary onClick={() => setPage(newPage("gallery"))}><Plus size={14} /> Gallery page</Button>
          </div>
          <RowList
            table="magazine_pages"
            busy={busy}
            run={run}
            onEdit={(id) => setPage(pages.find((p) => p.id === id))}
            rows={pages.map((p) => ({ id: p.id, name: pageName(p), detail: p.content.kind[0].toUpperCase() + p.content.kind.slice(1), archived: p.archived }))}
          />
        </>
      );
    }
    return (
      <>
        <div className="mb-6 flex justify-center">
          <Button primary onClick={() => setProject(newProject())}><Plus size={14} /> New project</Button>
        </div>
        <RowList
          table="projects"
          busy={busy}
          run={run}
          onEdit={(id) => setProject(projects.find((p) => p.id === id))}
          rows={projects.map((p) => ({ id: p.id, name: p.title, detail: p.category, image: p.thumbnail || p.images[0], archived: p.archived }))}
        />
      </>
    );
  };

  return (
    <Shell isDark={isDark}>
      {!editing && <PageTitle pill={pill} title={TABS.find((t) => t.id === tab).label} />}
      {body()}
      <TabDock
        tabs={TABS}
        active={tab}
        onSelect={select}
        link={{ id: "/life", label: "Life", icon: HeartPulse }}
        isDark={isDark}
        toggleTheme={toggleTheme}
      />
    </Shell>
  );
}
