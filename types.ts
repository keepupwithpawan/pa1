export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  techStack: string[];
  palette: string[];
  link: string;
  images: string[];
  thumbnail?: string;
  thumbnailDark?: string;
  archived?: boolean;
}

export interface Position {
  x: number | string;
  y: number | string;
}

export interface LinkTile {
  label: string;
  href: string;
  color: string;
}

// Text blocks support [label](url) links, *italics* and blank-line breaks.
export type Block =
  | { type: "text"; text: string }
  | { type: "heading"; text: string }
  | { type: "links"; items: LinkTile[] }
  | { type: "image"; src: string };

export type TileSize = "small" | "tall" | "medium" | "large" | "full";

export type PageContent =
  | { kind: "cover"; headline: string; image: string }
  | { kind: "article"; blocks: Block[] }
  | { kind: "gallery"; title: string; images: { src: string; size: TileSize }[] };

export interface MagazinePage {
  id: string;
  content: PageContent;
  archived?: boolean;
}

export interface SiteSettings {
  name: string;
  tagline: string;
  resumeUrl: string;
}
