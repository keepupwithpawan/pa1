import { NextResponse } from "next/server";
import { isSignedIn } from "@/lib/auth";
import { db, isMissingTable } from "@/lib/supabase";

const VALID_ID = /^(test-)?(habits|goals|wishlist|2027-\d{2}-\d{2})$/;
const MAX_LENGTH = 200_000;

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

export async function GET() {
  if (!(await isSignedIn())) return json({ error: "Signed out" }, 401);
  const client = db();
  if (!client) return json({ synced: false });
  const { data, error } = await client.from("life_entries").select("id, data");
  if (error && isMissingTable(error)) return json({ synced: false });
  if (error) {
    console.error("life: load failed", error);
    return json({ error: "Load failed" }, 502);
  }
  return json({
    synced: true,
    data: Object.fromEntries(data.map((row) => [row.id, row.data])),
  });
}

/** Clears test mode: every "test-" entry and the photos attached to them. */
export async function DELETE() {
  if (!(await isSignedIn())) return json({ error: "Signed out" }, 401);
  const client = db();
  if (!client) return json({ error: "No database configured" }, 503);
  const { data, error } = await client
    .from("life_entries")
    .delete()
    .like("id", "test-%")
    .select("data");
  if (error) {
    console.error("life: clearing tests failed", error);
    return json({ error: "Delete failed" }, 502);
  }
  const photos = data
    .flatMap((row) => row.data.scraps ?? [])
    .filter((scrap: { type: string }) => scrap.type === "photo")
    .map((scrap: { src: string }) => scrap.src.split("/").pop());
  if (photos.length) await client.storage.from("journal").remove(photos);
  return json({ ok: true });
}

export async function PUT(request: Request) {
  if (!(await isSignedIn())) return json({ error: "Signed out" }, 401);
  const client = db();
  if (!client) return json({ error: "No database configured" }, 503);
  const body = await request.json().catch(() => null);
  const isObject = body?.data && typeof body.data === "object";
  if (!VALID_ID.test(body?.id) || !isObject) return json({ error: "Bad request" }, 400);
  if (JSON.stringify(body.data).length > MAX_LENGTH) {
    return json({ error: "Too large" }, 413);
  }
  const { error } = await client.from("life_entries").upsert({
    id: body.id,
    data: body.data,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    console.error("life: save failed", error);
    return json({ error: "Save failed" }, 502);
  }
  return json({ ok: true });
}
