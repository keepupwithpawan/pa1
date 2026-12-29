export interface Song {
  title: string;
  artist: string;
  image?: string;
  url: string;
  audio?: string;
}

/** Searches Apple Music's public catalogue, which needs no key. */
export async function searchSongs(term: string): Promise<Song[]> {
  const query = new URLSearchParams({ term, media: "music", entity: "song", limit: "8", country: "IN" });
  const response = await fetch(`https://itunes.apple.com/search?${query}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Apple responded ${response.status}`);
  const { results } = await response.json();
  return results.map((song: any) => ({
    title: song.trackName,
    artist: song.artistName,
    image: song.artworkUrl100?.replace("100x100", "300x300"),
    url: song.trackViewUrl,
    audio: song.previewUrl,
  }));
}
