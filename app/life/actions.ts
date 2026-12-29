"use server";

import { isSignedIn } from "@/lib/auth";
import * as journal from "@/lib/journal";
import type { SignedUpload } from "@/lib/storage";

export async function createJournalUpload(type: string): Promise<SignedUpload> {
  if (!(await isSignedIn())) return { error: "You’re signed out. Reload to sign in." };
  return journal.createJournalUpload(type);
}

export async function deleteJournalPhoto(src: string) {
  if (!(await isSignedIn())) return;
  await journal.deleteJournalPhoto(src);
}
