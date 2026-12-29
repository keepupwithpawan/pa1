import { EXTENSIONS, signUpload, type SignedUpload } from "./storage";
import { db } from "./supabase";

// Unlike the portfolio's "media", this bucket is private: photos only open
// through /life/photo, which checks the session. Callers check who is asking.
const BUCKET = "journal";
let bucketReady = false;

export async function createJournalUpload(type: string): Promise<SignedUpload> {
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
  const name = /^\/life\/photo\/([\w-]+\.\w+)$/.exec(src)?.[1];
  if (name) await db()?.storage.from(BUCKET).remove([name]);
}
