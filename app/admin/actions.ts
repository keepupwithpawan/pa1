"use server";

import * as admin from "@/lib/admin";
import type { Result, Table } from "@/lib/admin";
import { isSignedIn } from "@/lib/auth";
import type { SignedUpload } from "@/lib/storage";
import type { MagazinePage, Project, SiteSettings } from "@/types";

// Actions are public endpoints, so every one goes through this check.
async function guard<T extends Result>(run: () => Promise<T>): Promise<T | Result> {
  if (!(await isSignedIn())) return { error: "You’re signed out. Reload to sign in." };
  return run();
}

export async function saveProject(project: Project) {
  return guard(() => admin.saveProject(project));
}

export async function savePage(page: MagazinePage) {
  return guard(() => admin.savePage(page));
}

export async function saveSettings(data: SiteSettings) {
  return guard(() => admin.saveSettings(data));
}

export async function setArchived(table: Table, id: string, archived: boolean) {
  return guard(() => admin.setArchived(table, id, archived));
}

export async function remove(table: Table, id: string) {
  return guard(() => admin.remove(table, id));
}

export async function reorder(table: Table, ids: string[]) {
  return guard(() => admin.reorder(table, ids));
}

export async function importStarterContent() {
  return guard(() => admin.importStarterContent());
}

/** Where to upload a photo for the public site. */
export async function createUpload(type: string): Promise<SignedUpload> {
  return guard(() => admin.createUpload(type));
}
