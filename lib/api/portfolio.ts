import { randomUUID } from "node:crypto";
import { z } from "zod";
import * as admin from "@/lib/admin";
import { getAllContent } from "@/lib/content";
import { createJournalUpload } from "@/lib/journal";
import { EXTENSIONS } from "@/lib/storage";
import type { PageContent, Project } from "@/types";
import { ToolError, tool, webLink } from "./tool";

/** What's saved now. Writing before the import would replace the starter content on the site. */
async function content() {
  const all = await getAllContent();
  if (!all.ready) throw new ToolError("The database isn’t set up yet. Open /admin for the steps.");
  if (!all.projects.length || !all.pages.length) {
    throw new ToolError("The site still shows its starter content. Open /admin and choose Import current content first.");
  }
  return all;
}

const check = <T extends { error?: string }>(result: T) => {
  if (result.error) throw new ToolError(result.error);
  return result;
};

const TABLES = { projects: "projects", magazine: "magazine_pages" } as const;
const section = z.enum(["projects", "magazine"]);

async function rows(name: keyof typeof TABLES) {
  const { projects, pages } = await content();
  return name === "projects" ? projects : pages;
}

async function row(name: keyof typeof TABLES, id: string) {
  const found = (await rows(name)).find((r) => r.id === id);
  if (!found) throw new ToolError(`Nothing in ${name} has the id “${id}”. Use get_portfolio to see the ids.`);
  return found;
}

// These end up in links and image tags on the public site.
const sitePath = z.string().regex(/^\/(?!\/)\S*$/, "Use a path such as /assets/logo.png");
const image = z.union([webLink, sitePath]).describe("Address of an image that is already online. To add a new one, use create_photo_upload.");
const link = z.union([webLink, sitePath, z.string().regex(/^mailto:\S+$/i)]);
const color = z.string().regex(/^#[\da-f]{6}$/i, "Use a colour such as #004f2d");

const block = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("text"), text: z.string().describe("Supports [label](https://address), *italics* and blank lines between paragraphs.") }),
  z.strictObject({ type: z.literal("heading"), text: z.string() }),
  z.strictObject({ type: z.literal("links"), items: z.array(z.strictObject({ label: z.string(), href: link, color })) }),
  z.strictObject({ type: z.literal("image"), src: image }),
]);
const pageContent = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("cover"), headline: z.string(), image }),
  z.strictObject({ kind: z.literal("article"), blocks: z.array(block).min(1) }),
  z.strictObject({
    kind: z.literal("gallery"),
    title: z.string(),
    images: z.array(z.strictObject({ src: image, size: z.enum(["small", "tall", "medium", "large", "full"]) })),
  }),
]);

export const portfolioTools = [
  tool({
    name: "get_portfolio",
    title: "Read the portfolio",
    description: "Reads the public portfolio: site details, projects and magazine pages in order, with their ids. Archived ones are included and marked. Call this before changing anything.",
    input: z.strictObject({}),
    kind: "read",
    run: async () => {
      const { settings, projects, pages } = await content();
      return { site: settings, projects, magazine: pages };
    },
  }),

  tool({
    name: "save_project",
    title: "Add or change a project",
    description:
      "Changes a project if you pass its id, or adds a new one at the end. Only the fields you pass change; lists such as images and techStack are replaced whole. It goes live on the public site at once.",
    input: z.strictObject({
      id: z.string().optional().describe("From get_portfolio. Leave out to add a project."),
      title: z.string().trim().min(1).max(200).optional(),
      category: z.string().max(200).optional().describe("The small line under the title."),
      description: z.string().max(20_000).optional().describe("The story. Blank lines separate paragraphs."),
      techStack: z.array(z.string()).optional(),
      palette: z.array(color).optional(),
      link: z.union([webLink, sitePath, z.literal("")]).optional().describe("Live link. Empty hides the button."),
      images: z.array(image).min(1).optional().describe("At least one is needed for a new project."),
      thumbnail: z.union([image, z.literal("")]).optional().describe("Dock icon: a 512x512 transparent PNG or WebP with the logo centred, filling at most 80% of the width and 62% of the height, so it matches the others. Empty uses the first photo."),
      thumbnailDark: z.union([image, z.literal("")]).optional().describe("Dock icon for dark mode."),
    }),
    kind: "write",
    run: async ({ id, ...changes }) => {
      const { projects } = await content();
      const old = id ? ((await row("projects", id)) as Project) : undefined;
      const same = !old && projects.find((p) => p.title.trim().toLowerCase() === changes.title?.toLowerCase());
      if (same) throw new ToolError(`There is already a project called “${same.title}” (id ${same.id}). Pass its id to change it.`);
      const blank = { id: randomUUID(), title: "", category: "", description: "", techStack: [], palette: [], link: "", images: [] };
      const project: Project = { ...(old ?? blank), ...changes };
      check(await admin.saveProject(project));
      return { saved: project };
    },
  }),

  tool({
    name: "save_magazine_page",
    title: "Add or change a magazine page",
    description:
      "Replaces the content of a magazine page if you pass its id, or adds an article or gallery page at the end. Content is replaced whole, so start from what get_portfolio returns. It goes live at once.",
    input: z.strictObject({ id: z.string().optional().describe("Leave out to add a page."), content: pageContent }),
    kind: "write",
    run: async ({ id, content: next }) => {
      const old = id ? ((await row("magazine", id)) as { content: PageContent }).content : undefined;
      if (!id) await content();
      if (old ? old.kind !== next.kind : next.kind === "cover") {
        throw new ToolError(old ? `This is a ${old.kind} page, and its kind can’t change.` : "New pages are articles or galleries.");
      }
      const page = { id: id ?? randomUUID(), content: next as PageContent };
      check(await admin.savePage(page));
      return { saved: page };
    },
  }),

  tool({
    name: "save_site_details",
    title: "Change name, tagline or resume",
    description: "Changes the name, the line under it, or the resume link on the public site. Only what you pass changes. It goes live at once.",
    input: z.strictObject({
      name: z.string().trim().min(1).max(100).optional(),
      tagline: z.string().trim().min(1).max(200).optional(),
      resumeUrl: webLink.optional(),
    }),
    kind: "write",
    run: async (changes) => {
      const settings = { ...(await content()).settings, ...changes };
      check(await admin.saveSettings(settings));
      return { saved: settings };
    },
  }),

  tool({
    name: "set_archived",
    title: "Hide or show a project or page",
    description: "Hides a project or magazine page from the public site, or brings it back. Nothing is lost.",
    input: z.strictObject({ section, id: z.string(), archived: z.boolean() }),
    kind: "write",
    run: async ({ section, id, archived }) => {
      await row(section, id);
      check(await admin.setArchived(TABLES[section], id, archived));
      return { id, archived };
    },
  }),

  tool({
    name: "reorder",
    title: "Reorder projects or pages",
    description: "Puts the given projects or magazine pages first, in this order. Any you leave out keep their order after them.",
    input: z.strictObject({ section, ids: z.array(z.string()).min(1) }),
    kind: "write",
    run: async ({ section, ids }) => {
      const all = (await rows(section)).map((r) => r.id);
      const first = [...new Set(ids)];
      const unknown = first.find((id) => !all.includes(id));
      if (unknown) throw new ToolError(`Nothing in ${section} has the id “${unknown}”.`);
      const order = [...first, ...all.filter((id) => !first.includes(id))];
      check(await admin.reorder(TABLES[section], order));
      return { order };
    },
  }),

  tool({
    name: "delete_forever",
    title: "Delete a project or page forever",
    description: "Permanently deletes a project or magazine page. It must be archived first, and this can't be undone. Always confirm with the user; prefer set_archived.",
    input: z.strictObject({ section, id: z.string() }),
    kind: "destructive",
    run: async ({ section, id }) => {
      const old = await row(section, id);
      if (!old.archived) throw new ToolError("Only archived items can be deleted. Archive it first with set_archived.");
      check(await admin.remove(TABLES[section], id));
      return { deleted: old };
    },
  }),

  tool({
    name: "create_photo_upload",
    title: "Upload a photo",
    description:
      "Gets a one-time address for uploading a photo of up to 15 MB. Send the file's bytes to uploadUrl with an HTTP PUT and the same Content-Type, then use viewUrl in save_project, save_magazine_page or attach_to_day. Portfolio photos are public; journal photos are private.",
    input: z.strictObject({
      place: z.enum(["portfolio", "journal"]),
      type: z.enum(Object.keys(EXTENSIONS) as [string, ...string[]]),
    }),
    kind: "write",
    run: async ({ place, type }) => check(await (place === "journal" ? createJournalUpload(type) : admin.createUpload(type))),
  }),
];
