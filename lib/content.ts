import { PROJECTS, SETTINGS } from "../constants";
import { MAGAZINE_PAGES } from "../data/magazine";
import type { MagazinePage, Project, SiteSettings } from "../types";
import { db, isMissingTable } from "./supabase";

export const toProject = (row: any): Project => ({
  id: row.id,
  title: row.title,
  category: row.category,
  description: row.description,
  techStack: row.tech_stack,
  palette: row.palette,
  link: row.link,
  images: row.images,
  thumbnail: row.thumbnail ?? undefined,
  thumbnailDark: row.thumbnail_dark ?? undefined,
  archived: row.archived,
});

export const fromProject = (project: Project) => ({
  id: project.id,
  title: project.title,
  category: project.category,
  description: project.description,
  tech_stack: project.techStack,
  palette: project.palette,
  link: project.link,
  images: project.images,
  thumbnail: project.thumbnail || null,
  thumbnail_dark: project.thumbnailDark || null,
});

const toPage = (row: any): MagazinePage => ({
  id: row.id,
  content: row.content,
  archived: row.archived,
});

/** Every row of a table, or null if the database or the table isn't set up. */
async function readRows(table: string, order?: string) {
  const client = db();
  if (!client) return null;
  const query = client.from(table).select("*");
  const { data, error } = await (order ? query.order(order).order("id") : query);
  if (error && isMissingTable(error)) return null;
  if (error) throw new Error(`Couldn't read ${table}: ${error.message}`);
  return data as any[];
}

/** The site's own settings; the table also holds the theme. */
const siteData = (rows: any[] | null) => rows?.find((row) => row.id === "site")?.data;

/** Everything, archived included, for the admin panel. */
export async function getAllContent() {
  const [projects, pages, settings] = await Promise.all([
    readRows("projects", "position"),
    readRows("magazine_pages", "position"),
    readRows("site_settings"),
  ]);
  return {
    ready: !!(projects && pages && settings),
    projects: (projects ?? []).map(toProject),
    pages: (pages ?? []).map(toPage),
    settings: { ...SETTINGS, ...siteData(settings) } as SiteSettings,
  };
}

// Public pages. A failed read at runtime throws, so Next keeps serving the last
// good page; during a build there is no such page, so use the starter content.
async function readPublic(table: string, order?: string) {
  try {
    return await readRows(table, order);
  } catch (error) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error(error);
    return null;
  }
}

export async function getProjects() {
  const rows = await readPublic("projects", "position");
  if (!rows?.length) return PROJECTS;
  return rows.map(toProject).filter((p) => !p.archived);
}

export async function getPages() {
  const rows = await readPublic("magazine_pages", "position");
  if (!rows?.length) return MAGAZINE_PAGES;
  return rows.map(toPage).filter((p) => !p.archived);
}

export async function getSettings(): Promise<SiteSettings> {
  const rows = await readPublic("site_settings");
  return { ...SETTINGS, ...siteData(rows) };
}
