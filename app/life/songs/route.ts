import { isSignedIn } from "@/lib/auth";

/** Searches Apple Music's public catalogue, which needs no key. */
export async function GET(request: Request) {
  if (!(await isSignedIn())) return Response.json({ error: "Signed out" }, { status: 401 });
  const term = new URL(request.url).searchParams.get("q")?.trim().slice(0, 100);
  if (!term) return Response.json([]);
  const query = new URLSearchParams({ term, media: "music", entity: "song", limit: "8", country: "IN" });
  try {
    const response = await fetch(`https://itunes.apple.com/search?${query}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Apple responded ${response.status}`);
    const { results } = await response.json();
    return Response.json(
      results.map((song: any) => ({
        title: song.trackName,
        artist: song.artistName,
        image: song.artworkUrl100?.replace("100x100", "300x300"),
        url: song.trackViewUrl,
        audio: song.previewUrl,
      })),
    );
  } catch (error) {
    console.error("life: song search failed", error);
    return Response.json({ error: "Search failed" }, { status: 502 });
  }
}
