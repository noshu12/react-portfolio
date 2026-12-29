"use client";

import CrudEditor from "@/components/admin/CrudEditor";

export default function AdminProjectsPage() {
  return (
    <CrudEditor
      resource="projects"
      title="Projects"
      description="Featured projects appear in Selected Work in all 7 designs; the rest go to the More Builds archive. Add a screenshot or a video — without one, the project's animated diagram shows."
      fields={[
        { name: "title", label: "Title", required: true, placeholder: "Project name" },
        {
          name: "category",
          label: "Field",
          placeholder: "Blockchain, Full-Stack, Data Engineering…",
          help: "Type any field name. A new name creates a new field everywhere on the site.",
        },
        {
          name: "diagramType",
          label: "Animated diagram",
          type: "select",
          options: ["auto", "escrow", "satellite", "chain", "pipeline", "weather", "scd", "generic"],
          help: "Shown when there is no screenshot/video. Auto picks from the field.",
        },
        { name: "description", label: "Description", type: "textarea", required: true, placeholder: "What it is, what it does, the proof." },
        { name: "techStack", label: "Tech stack", placeholder: "React, Node.js, MongoDB", help: "Comma-separated." },
        { name: "liveUrl", label: "Live link", placeholder: "https://…" },
        { name: "codeUrl", label: "Code link", placeholder: "https://github.com/…" },
        {
          name: "imageUrl",
          label: "Screenshot / image",
          type: "upload-image",
          help: "Upload a screenshot (max 8 MB) or paste an image URL. Replaces the animated diagram.",
        },
        {
          name: "videoUrl",
          label: "Video",
          type: "upload-video",
          placeholder: "YouTube/Vimeo link, or upload an MP4/WebM below",
          help: "Upload a video file (max 100 MB) or paste a YouTube/Vimeo link. Video wins over image.",
        },
        { name: "featured", label: "Selected Work", type: "checkbox", placeholder: "Show in Selected Work (otherwise archive)" },
        { name: "sortOrder", label: "Order", type: "number", help: "Lower number shows first." },
        { name: "slug", label: "Slug", placeholder: "auto-filled from title", help: "URL-safe ID. Leave blank when adding; it fills itself." },
      ]}
      rowTitle={(r) => String(r.title)}
      rowSubtitle={(r) =>
        `${String(r.category)} · ${r.featured ? "Selected Work" : "Archive"} · order ${String(r.sortOrder)}${r.videoUrl ? " · has video" : r.imageUrl ? " · has image" : " · animated diagram"}`
      }
    />
  );
}
