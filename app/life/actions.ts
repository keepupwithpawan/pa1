"use server";

import { isSignedIn } from "@/lib/auth";
import { EXTENSIONS, signUpload, type SignedUpload } from "@/lib/storage";
import { db } from "@/lib/supabase";

// Unlike the portfolio's "media", this bucket is private: photos only open
// through /life/photo, which checks the session.
const BUCKET = "journal";
let bucketReady = false;

export async function createJournalUpload(type: string): Promise<SignedUpload> {
  if (!(await isSignedIn())) return { error: "You’re signed out. Reload to sign in." };
  if (!bucketReady) {
    // Fails harmlessly when the bucket already exists.
    await db()?.storage.createBucket(BUCKET, {
      public: false,
      fileSizeLimit: 15 * 1024 * 1024,
      allowedMimeTypes: Object.keys(EXTENSIONS),
    });
    bucketReady = true;
  }
  return signUpload(BUCKET, type, (path) => `/life/photo/${path}`);
}

export async function deleteJournalPhoto(src: string) {
  if (!(await isSignedIn())) return;
  const name = /^\/life\/photo\/([\w-]+\.\w+)$/.exec(src)?.[1];
  if (name) await db()?.storage.from(BUCKET).remove([name]);
}
