import { isSignedIn } from "@/lib/auth";
import { searchSongs } from "@/lib/songs";

export async function GET(request: Request) {
  if (!(await isSignedIn())) return Response.json({ error: "Signed out" }, { status: 401 });
  const term = new URL(request.url).searchParams.get("q")?.trim().slice(0, 100);
  if (!term) return Response.json([]);
  try {
    return Response.json(await searchSongs(term));
  } catch (error) {
    console.error("life: song search failed", error);
    return Response.json({ error: "Search failed" }, { status: 502 });
  }
}
