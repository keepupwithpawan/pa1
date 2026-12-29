import { isSignedIn } from "@/lib/auth";
import { previewLink } from "@/lib/preview";

export async function GET(request: Request) {
  if (!(await isSignedIn())) return Response.json({ error: "Signed out" }, { status: 401 });
  const url = new URL(request.url).searchParams.get("url") ?? "";
  if (!URL.canParse(url)) return Response.json({ error: "Not a link" }, { status: 400 });
  // Plenty of sites block previews. The link is still worth keeping, so that isn't an error.
  return Response.json(await previewLink(url).catch(() => ({})));
}
