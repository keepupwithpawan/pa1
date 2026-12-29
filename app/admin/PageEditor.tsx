"use client";

import { Plus, X } from "lucide-react";
import { PageBody } from "@/components/Magazine";
import { Button, Field, IconButton, inputClass } from "@/components/ui";
import type { Block, LinkTile, MagazinePage, PageContent, TileSize } from "@/types";
import { savePage } from "./actions";
import { Editor } from "./Editor";
import { ImageField, ImageList, MoveButtons, move } from "./fields";

const SIZES: Record<TileSize, string> = {
  small: "Small square",
  tall: "Tall",
  medium: "Medium",
  large: "Large",
  full: "Full width",
};
const BLOCK_NAMES: Record<Block["type"], string> = {
  text: "Text",
  heading: "Heading",
  links: "Link tiles",
  image: "Photo",
};
const NEW_BLOCKS: Record<Block["type"], Block> = {
  text: { type: "text", text: "" },
  heading: { type: "heading", text: "" },
  links: { type: "links", items: [{ label: "", href: "", color: "#004f2d" }] },
  image: { type: "image", src: "" },
};

export const newPage = (kind: "article" | "gallery"): MagazinePage => ({
  id: crypto.randomUUID(),
  content:
    kind === "article"
      ? { kind, blocks: [NEW_BLOCKS.heading, NEW_BLOCKS.text] }
      : { kind, title: "Gallery", images: [] },
});

export const pageName = ({ content }: MagazinePage) => {
  if (content.kind === "cover") return content.headline || "Cover";
  if (content.kind === "gallery") return content.title || "Gallery";
  const block =
    content.blocks.find((b) => b.type === "heading") ??
    content.blocks.find((b) => b.type === "text");
  return (block && "text" in block && block.text) || "Untitled article";
};

function LinksEditor({ items, onChange }: { items: LinkTile[]; onChange: (items: LinkTile[]) => void }) {
  const patch = (index: number, value: Partial<LinkTile>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...value } : item)));
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2">
          <input type="color" aria-label="Tile colour" value={item.color} onChange={(e) => patch(i, { color: e.target.value })} className="h-9 w-10 shrink-0 cursor-pointer rounded-[8px] border border-black/20 bg-transparent p-1 dark:border-white/20" />
          <input aria-label="Tile label" placeholder="Label" value={item.label} onChange={(e) => patch(i, { label: e.target.value })} className={`${inputClass} w-32! flex-none`} />
          <input aria-label="Tile link" placeholder="https://" value={item.href} onChange={(e) => patch(i, { href: e.target.value })} className={`${inputClass} min-w-40 flex-1`} />
          <IconButton label="Remove link" onClick={() => onChange(items.filter((_, n) => n !== i))}><X size={15} /></IconButton>
        </div>
      ))}
      <Button onClick={() => onChange([...items, { label: "", href: "", color: "#004f2d" }])}><Plus size={14} /> Add link</Button>
    </div>
  );
}

function BlockFields({ block, onChange }: { block: Block; onChange: (block: Block) => void }) {
  switch (block.type) {
    case "heading":
      return <input aria-label="Heading" className={inputClass} value={block.text} onChange={(e) => onChange({ ...block, text: e.target.value })} />;
    case "text":
      return <textarea aria-label="Text" rows={8} className={inputClass} value={block.text} onChange={(e) => onChange({ ...block, text: e.target.value })} />;
    case "image":
      return <ImageField label="Photo" value={block.src} onChange={(src) => onChange({ ...block, src })} />;
    case "links":
      return <LinksEditor items={block.items} onChange={(items) => onChange({ ...block, items })} />;
  }
}

function ArticleFields({ blocks, onChange }: { blocks: Block[]; onChange: (blocks: Block[]) => void }) {
  return (
    <>
      <p className="text-sm text-gray-500 dark:text-zinc-400">
        In text, write links as [label](https://address) and italics as *words*. Leave a blank line between paragraphs.
      </p>
      <ul className="space-y-3">
        {blocks.map((block, index) => (
          <li key={index} className="rounded-[8px] border border-black/10 p-3 dark:border-white/10">
            <div className="mb-2 flex items-center">
              <span className="flex-1 text-sm font-medium">{BLOCK_NAMES[block.type]}</span>
              <MoveButtons index={index} count={blocks.length} name="block" onMove={(to) => onChange(move(blocks, index, to))} />
              <IconButton label="Remove block" onClick={() => confirm("Remove this block?") && onChange(blocks.filter((_, i) => i !== index))}><X size={15} /></IconButton>
            </div>
            <BlockFields block={block} onChange={(next) => onChange(blocks.map((b, i) => (i === index ? next : b)))} />
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(NEW_BLOCKS) as Block["type"][]).map((type) => (
          <Button key={type} onClick={() => onChange([...blocks, NEW_BLOCKS[type]])}><Plus size={14} /> {BLOCK_NAMES[type]}</Button>
        ))}
      </div>
    </>
  );
}

function ContentFields({ content, onChange }: { content: PageContent; onChange: (content: PageContent) => void }) {
  if (content.kind === "cover") {
    return (
      <>
        <Field label="Headline"><textarea rows={2} className={inputClass} value={content.headline} onChange={(e) => onChange({ ...content, headline: e.target.value })} /></Field>
        <ImageField label="Cover photo" value={content.image} onChange={(image) => onChange({ ...content, image })} />
      </>
    );
  }
  if (content.kind === "article") {
    return <ArticleFields blocks={content.blocks} onChange={(blocks) => onChange({ ...content, blocks })} />;
  }
  return (
    <>
      <Field label="Title"><input className={inputClass} value={content.title} onChange={(e) => onChange({ ...content, title: e.target.value })} /></Field>
      <ImageList
        images={content.images}
        create={(src) => ({ src, size: "small" as TileSize })}
        onChange={(images) => onChange({ ...content, images })}
        extra={(image, update) => (
          <select aria-label="Photo size" value={image.size} onChange={(e) => update({ ...image, size: e.target.value as TileSize })} className="max-w-full rounded-[8px] border border-black/20 bg-white px-2 py-1 text-sm text-black dark:border-white/20 dark:bg-[#111] dark:text-white">
            {Object.entries(SIZES).map(([size, label]) => <option key={size} value={size}>{label}</option>)}
          </select>
        )}
      />
    </>
  );
}

export function PageEditor({ page, onClose }: { page: MagazinePage; onClose: () => void }) {
  return (
    <Editor
      name={`${page.content.kind}.txt`}
      initial={page}
      save={savePage}
      onClose={onClose}
      preview={(draft, close) => (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-md" onClick={close}>
          <div role="dialog" aria-label="Page preview" className="relative h-[90dvh] w-full max-w-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <PageBody content={draft.content} />
            <IconButton label="Close preview" autoFocus onClick={close} className="absolute! -top-3 -right-3 z-30 rounded-full! bg-white! text-black! shadow"><X size={16} /></IconButton>
          </div>
        </div>
      )}
    >
      {(draft, patch) => <ContentFields content={draft.content} onChange={(content) => patch({ content })} />}
    </Editor>
  );
}
