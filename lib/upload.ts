import { createUpload } from "@/app/admin/actions";
import type { SignedUpload } from "./storage";

const MAX_SIDE = 2400;

/** Phone photos are huge, so shrink them to WebP before uploading. */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(png|jpeg|webp|avif)$/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const smaller = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.88),
  );
  return smaller && smaller.size < file.size ? smaller : file;
}

/** Uploads a photo and returns its address. Goes to the public site's photos by default. */
export async function uploadImage(
  file: File,
  sign: (type: string) => Promise<SignedUpload> = createUpload,
) {
  const image = await shrink(file);
  const { error, uploadUrl, viewUrl } = await sign(image.type);
  if (error) throw new Error(error);
  // Same request the Supabase client makes for a signed upload.
  const form = new FormData();
  form.append("cacheControl", "31536000");
  form.append("", image);
  const response = await fetch(uploadUrl, { method: "PUT", body: form });
  if (!response.ok) throw new Error(`Couldn’t upload ${file.name}. Try again.`);
  return viewUrl;
}
