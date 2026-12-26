"use client";

import CrudEditor from "@/components/admin/CrudEditor";

export default function AdminCertificationsPage() {
  return (
    <CrudEditor
      resource="certifications"
      title="Certifications"
      description="Certificates and programs, shown in the credentials section of every design."
      fields={[
        { name: "name", label: "Name", required: true, placeholder: "Certified Data Engineer" },
        { name: "issuer", label: "Issuer", placeholder: "micro1" },
        { name: "period", label: "Period", placeholder: "04/2026" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "sortOrder", label: "Order", type: "number" },
      ]}
      rowTitle={(r) => String(r.name)}
      rowSubtitle={(r) => [r.issuer, r.period].filter(Boolean).join(" · ")}
    />
  );
}
