"use client";

import CrudEditor from "@/components/admin/CrudEditor";

export default function AdminEducationPage() {
  return (
    <CrudEditor
      resource="education"
      title="Education"
      description="Degrees and schooling. One bullet point per line."
      fields={[
        { name: "degree", label: "Degree", required: true, placeholder: "BS — Computer Science" },
        { name: "school", label: "School / university", required: true },
        { name: "period", label: "Period", required: true, placeholder: "02/2023 – 12/2026" },
        { name: "bullets", label: "Bullet points", type: "textarea", help: "One bullet per line." },
        { name: "sortOrder", label: "Order", type: "number" },
      ]}
      rowTitle={(r) => String(r.degree)}
      rowSubtitle={(r) => `${String(r.school)} · ${String(r.period)}`}
    />
  );
}
