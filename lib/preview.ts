import { lookup } from "node:dns/promises";
import { BlockList, isIPv6 } from "node:net";

export interface Preview {
  title?: string;
  description?: string;
  image?: string;
  site?: string;
}

const MAX_BYTES = 512 * 1024;
const MAX_REDIRECTS = 5;

// The server fetches whatever link is pasted, so keep it off private networks.
const privateRanges = new BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3],
] as const) privateRanges.addSubnet(address, prefix, "ipv4");
for (const [address, prefix] of [["::", 127], ["64:ff9b::", 96], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8]] as const) {
  privateRanges.addSubnet(address, prefix, "ipv6");
}

async function assertPublic(url: URL) {
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Not a web link");
  const addresses = await lookup(url.hostname.replace(/^\[|\]$/g, ""), { all: true });
  for (const { address } of addresses) {
    if (privateRanges.check(address, isIPv6(address) ? "ipv6" : "ipv4")) throw new Error("Private address");
  }
}

async function get(link: string) {
  let url = new URL(link);
  const signal = AbortSignal.timeout(8000);
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    await assertPublic(url);
    const response = await fetch(url, {
      redirect: "manual",
      signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)",
        Accept: "text/html,application/xhtml+xml,image/*;q=0.8,*/*;q=0.5",
      },
    });
    const next = response.headers.get("location");
    if (response.status < 300 || response.status >= 400 || !next) return { response, url };
    await response.body?.cancel();
    url = new URL(next, url);
  }
  throw new Error("Too many redirects");
}

/** Reads up to the end of <head>, which is where the useful tags are. */
async function readHead(response: Response) {
  const charset = /charset=["']?([\w-]+)/i.exec(response.headers.get("content-type") ?? "")?.[1] ?? "utf-8";
  const decoder = new TextDecoder(charset);
  const reader = response.body.getReader();
  let html = "";
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    html += decoder.decode(value, { stream: true });
    if (/<\/head>/i.test(html)) break;
  }
  await reader.cancel();
  return html;
}

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (text: string) =>
  text
    .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => {
      if (name) return NAMED[name.toLowerCase()] ?? all;
      const code = parseInt(hex ?? dec, hex ? 16 : 10);
      return code <= 0x10ffff ? String.fromCodePoint(code) : all;
    })
    .replace(/\s+/g, " ")
    .trim();

export function parseHead(html: string, base: URL): Preview {
  const meta: Record<string, string> = {};
  for (const [tag] of html.matchAll(/<meta\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi)) {
    const attributes: Record<string, string> = {};
    for (const [, name, double, single, bare] of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      attributes[name.toLowerCase()] = decode(double ?? single ?? bare);
    }
    const key = (attributes.property ?? attributes.name)?.toLowerCase();
    if (key && attributes.content) meta[key] ??= attributes.content;
  }
  const image = meta["og:image:secure_url"] ?? meta["og:image"] ?? meta["twitter:image"] ?? meta["twitter:image:src"];
  return {
    title: meta["og:title"] ?? meta["twitter:title"] ?? decode(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? ""),
    description: meta["og:description"] ?? meta["twitter:description"] ?? meta.description,
    image: image && URL.canParse(image, base.href) ? new URL(image, base).href : undefined,
    site: meta["og:site_name"],
  };
}

// These two answer reliably through their official embed addresses, but often
// turn away servers that ask for the page itself.
const EMBEDS: [RegExp, string][] = [
  [/^(www\.|m\.|music\.)?youtube\.com$|^youtu\.be$/, "https://www.youtube.com/oembed?format=json&url="],
  [/^open\.spotify\.com$/, "https://open.spotify.com/oembed?url="],
];

export async function previewLink(link: string): Promise<Preview> {
  const embed = EMBEDS.find(([host]) => host.test(new URL(link).hostname))?.[1];
  if (embed) {
    const response = await fetch(embed + encodeURIComponent(link), { signal: AbortSignal.timeout(8000) });
    if (response.ok) {
      const data = await response.json();
      return { title: data.title, description: data.author_name, image: data.thumbnail_url, site: data.provider_name };
    }
  }
  const { response, url } = await get(link);
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !/^text\/html|^application\/xhtml/.test(type)) {
    await response.body?.cancel();
    return response.ok && type.startsWith("image/") ? { image: url.href } : {};
  }
  const preview = parseHead(await readHead(response), url);
  const trim = (text: string | undefined, max: number) => text?.slice(0, max) || undefined;
  return { ...preview, title: trim(preview.title, 200), description: trim(preview.description, 300) };
}
