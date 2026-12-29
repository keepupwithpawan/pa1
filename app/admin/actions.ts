"use server";

import { revalidatePath } from "next/cache";
import { PROJECTS, SETTINGS } from "@/constants";
import { MAGAZINE_PAGES } from "@/data/magazine";
import { isSignedIn } from "@/lib/auth";
import { fromProject } from "@/lib/content";
import { signUpload, type SignedUpload } from "@/lib/storage";
import { db } from "@/lib/supabase";
import type { MagazinePage, Project, SiteSettings } from "@/types";

type Table = "projects" | "magazine_pages";
type Result = { error?: string };
type Client = NonNullable<ReturnType<typeof db>>;

// Actions are public endpoints, so every one goes through this check.
async function write(
  run: (client: Client) => Promise<{ error: { message: string } | null }[]>,
): Promise<Result> {
  if (!(await isSignedIn())) return { error: "You’re signed out. Reload to sign in." };
  const client = db();
  if (!client) return { error: "The database isn’t connected." };
  const failed = (await run(client)).find((result) => result.error);
  if (failed) {
    console.error("admin: write failed", failed.error);
    return { error: `Couldn’t save: ${failed.error.message}` };
  }
  revalidatePath("/");
  revalidatePath("/magazine");
  revalidatePath("/admin");
  return {};
}

const checkTable = (table: Table) => {
  if (table !== "projects" && table !== "magazine_pages") throw new Error("Unknown table");
};

const now = () => new Date().toISOString();

/** Updates a row, or adds it at the end if it's new. */
async function save(client: Client, table: Table, row: { id: string }) {
  const updated = await client
    .from(table)
    .update({ ...row, updated_at: now() })
    .eq("id", row.id)
    .select("id");
  if (updated.error || updated.data.length) return [updated];
  const last = await client
    .from(table)
    .select("position")
    .order("position", { ascending: false })
    .limit(1);
  if (last.error) return [last];
  const position = (last.data[0]?.position ?? -1) + 1;
  return [await client.from(table).insert({ ...row, position })];
}

export async function saveProject(project: Project) {
  if (!project.title.trim()) return { error: "Give the project a title." };
  if (!project.images.length) return { error: "Add at least one photo." };
  return write((client) => save(client, "projects", fromProject(project)));
}

export async function savePage({ id, content }: MagazinePage) {
  return write((client) =>
    save(client, "magazine_pages", { id, content } as { id: string }),
  );
}

export async function saveSettings(data: SiteSettings) {
  return write(async (client) => [
    await client.from("site_settings").upsert({ id: "site", data, updated_at: now() }),
  ]);
}

export async function setArchived(table: Table, id: string, archived: boolean) {
  checkTable(table);
  return write(async (client) => [
    await client.from(table).update({ archived }).eq("id", id),
  ]);
}

export async function remove(table: Table, id: string) {
  checkTable(table);
  return write(async (client) => [await client.from(table).delete().eq("id", id)]);
}

export async function reorder(table: Table, ids: string[]) {
  checkTable(table);
  return write((client) =>
    Promise.all(
      ids.map(async (id, position) =>
        client.from(table).update({ position }).eq("id", id),
      ),
    ),
  );
}

/** Copies the starter content in. Rows that already exist are left alone. */
export async function importStarterContent() {
  const skip = { ignoreDuplicates: true };
  return write(async (client) => [
    await client
      .from("projects")
      .upsert(PROJECTS.map((p, position) => ({ ...fromProject(p), position })), skip),
    await client
      .from("magazine_pages")
      .upsert(MAGAZINE_PAGES.map(({ id, content }, position) => ({ id, content, position })), skip),
    await client.from("site_settings").upsert({ id: "site", data: SETTINGS }, skip),
  ]);
}

/** Where to upload a photo for the public site. */
export async function createUpload(type: string): Promise<SignedUpload> {
  if (!(await isSignedIn())) return { error: "You’re signed out. Reload to sign in." };
  return signUpload("media", type, (path) =>
    db().storage.from("media").getPublicUrl(path).data.publicUrl,
  );
}
