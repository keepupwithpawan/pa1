import { isSignedIn } from "@/lib/auth";
import { db } from "@/lib/supabase";

const HOUR = 3600;

/** Sends a signed-in visitor to a temporary link for a private journal photo. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!(await isSignedIn())) return new Response("Signed out", { status: 401 });
  const { name } = await params;
  const bucket = db()?.storage.from("journal");
  if (!bucket || !/^[\w-]+\.\w+$/.test(name)) return new Response("Not found", { status: 404 });
  const { data, error } = await bucket.createSignedUrl(name, HOUR);
  if (error) return new Response("Not found", { status: 404 });
  return new Response(null, {
    status: 302,
    headers: { Location: data.signedUrl, "Cache-Control": `private, max-age=${HOUR - 300}` },
  });
}
