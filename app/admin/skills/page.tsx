"use client";

import CrudEditor from "@/components/admin/CrudEditor";

export default function AdminSkillsPage() {
  return (
    <CrudEditor
      resource="skills"
      title="Skills"
      description="Skill categories shown in every design. Skills are comma-separated."
      fields={[
        { name: "name", label: "Category name", required: true, placeholder: "Blockchain" },
        { name: "skills", label: "Skills", type: "textarea", placeholder: "Solidity, Foundry, OpenZeppelin", help: "Comma-separated." },
        { name: "sortOrder", label: "Order", type: "number" },
      ]}
      rowTitle={(r) => String(r.name)}
      rowSubtitle={(r) => String(r.skills)}
    />
  );
}
