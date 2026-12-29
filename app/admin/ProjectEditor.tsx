"use client";

import { ProjectDetail } from "@/components/ProjectDetail";
import { Field, inputClass } from "@/components/ui";
import { fitIcon } from "@/lib/icon";
import type { Project } from "@/types";
import { saveProject } from "./actions";
import { Editor } from "./Editor";
import { ImageField, ImageList, PaletteField, TagsField } from "./fields";

export const newProject = (): Project => ({
  id: crypto.randomUUID(),
  title: "",
  category: "",
  description: "",
  techStack: [],
  palette: [],
  link: "",
  images: [],
});

export function ProjectEditor({ project, isDark, onClose }: { project: Project; isDark: boolean; onClose: () => void }) {
  return (
    <Editor
      name={project.title ? "edit-project.txt" : "new-project.txt"}
      initial={project}
      save={saveProject}
      onClose={onClose}
      preview={(draft, close) => <ProjectDetail project={draft} onClose={close} isDark={isDark} />}
    >
      {(draft, patch) => (
        <>
          <Field label="Title">
            <input className={inputClass} value={draft.title} onChange={(e) => patch({ title: e.target.value })} />
          </Field>
          <Field label="Category" hint="The small line under the title.">
            <input className={inputClass} value={draft.category} onChange={(e) => patch({ category: e.target.value })} />
          </Field>
          <Field label="The story" hint="Leave a blank line between paragraphs.">
            <textarea rows={10} className={inputClass} value={draft.description} onChange={(e) => patch({ description: e.target.value })} />
          </Field>
          <div role="group" aria-label="Photos">
            <p className="mb-1.5 text-sm font-medium">Photos</p>
            <ImageList
              images={draft.images.map((src) => ({ src }))}
              create={(src) => ({ src })}
              onChange={(images) => patch({ images: images.map((i) => i.src) })}
            />
          </div>
          <ImageField label="Dock icon" hint="Uploads are resized to match the other icons. Without one, the first photo is used." prepare={fitIcon} value={draft.thumbnail} onChange={(thumbnail) => patch({ thumbnail })} />
          <ImageField label="Dock icon for dark mode" hint="Optional." prepare={fitIcon} value={draft.thumbnailDark} onChange={(thumbnailDark) => patch({ thumbnailDark })} />
          <Field label="Live link" hint="Leave empty to hide the arrow button.">
            <input type="url" className={inputClass} placeholder="https://" value={draft.link} onChange={(e) => patch({ link: e.target.value })} />
          </Field>
          <TagsField tags={draft.techStack} onChange={(techStack) => patch({ techStack })} />
          <PaletteField colors={draft.palette} onChange={(palette) => patch({ palette })} />
        </>
      )}
    </Editor>
  );
}
