import { randomUUID } from "node:crypto";
import { db } from "./supabase";

export const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export interface SignedUpload {
  error?: string;
  /** One-time address the browser sends the photo to, skipping the server's size limit. */
  uploadUrl?: string;
  /** Where the photo can be seen afterwards. */
  viewUrl?: string;
}

export async function signUpload(
  bucketName: string,
  type: string,
  viewUrl: (path: string) => string,
): Promise<SignedUpload> {
  const bucket = db()?.storage.from(bucketName);
  if (!bucket) return { error: "The database isn’t connected." };
  const extension = EXTENSIONS[type];
  if (!extension) return { error: "Use a PNG, JPG, WebP, AVIF, GIF or SVG image." };
  const path = `${randomUUID()}.${extension}`;
  const { data, error } = await bucket.createSignedUploadUrl(path);
  if (error) return { error: `Couldn’t start the upload: ${error.message}` };
  return { uploadUrl: data.signedUrl, viewUrl: viewUrl(path) };
}
