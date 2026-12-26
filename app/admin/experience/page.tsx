"use client";

import CrudEditor from "@/components/admin/CrudEditor";

export default function AdminExperiencePage() {
  return (
    <CrudEditor
      resource="experience"
      title="Experience"
      description="Work experience entries. One bullet point per line — keep them short and provable."
      fields={[
        { name: "role", label: "Role", required: true, placeholder: "Software Developer Intern" },
        { name: "org", label: "Organisation", required: true, placeholder: "SMIT (Saylani Mass IT Training)" },
        { name: "period", label: "Period", required: true, placeholder: "10/2026 – Present" },
        { name: "bullets", label: "Bullet points", type: "textarea", help: "One bullet per line." },
        { name: "sortOrder", label: "Order", type: "number" },
      ]}
      rowTitle={(r) => `${String(r.role)} — ${String(r.org)}`}
      rowSubtitle={(r) => String(r.period)}
    />
  );
}
