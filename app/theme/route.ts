import { NextResponse } from "next/server";
import { isSignedIn } from "@/lib/auth";
import { db, isMissingTable } from "@/lib/supabase";

// Light or dark, as { is_dark: true | false } in the "theme" row of site_settings.
const ROW = "theme";

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

export async function GET() {
  const client = db();
  if (!client || !(await isSignedIn())) return json({ signedIn: false, isDark: null });
  const { data, error } = await client
    .from("site_settings")
    .select("data")
    .eq("id", ROW)
    .maybeSingle();
  if (error && isMissingTable(error)) return json({ signedIn: false, isDark: null });
  if (error) {
    console.error("theme: load failed", error);
    return json({ error: "Load failed" }, 502);
  }
  return json({ signedIn: true, isDark: data?.data.is_dark ?? null });
}

export async function PUT(request: Request) {
  if (!(await isSignedIn())) return json({ error: "Signed out" }, 401);
  const client = db();
  if (!client) return json({ error: "No database configured" }, 503);
  const body = await request.json().catch(() => null);
  if (typeof body?.isDark !== "boolean") return json({ error: "Bad request" }, 400);
  const { error } = await client.from("site_settings").upsert({
    id: ROW,
    data: { is_dark: body.isDark },
    updated_at: new Date().toISOString(),
  });
  if (error) {
    console.error("theme: save failed", error);
    return json({ error: "Save failed" }, 502);
  }
  return json({ ok: true });
}
