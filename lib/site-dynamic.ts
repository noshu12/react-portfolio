import { splitList, type SiteData } from "./types";

/**
 * Everything on the site that used to be hard-coded counts / fields /
 * name now derives from the data the admin controls:
 * - selected projects = featured projects in the database
 * - fields = the distinct project categories (add a project in a new
 *   category and a new field appears everywhere)
 * - smart contracts / passing tests = admin Site Content settings
 *   (statContracts / statTests), defaulting to the current real numbers
 * - field blurbs/points = optional fieldsJson setting, else built from
 *   the matching skill category / project tech stacks
 * - name = settings.name everywhere
 */

export interface FieldInfo {
  name: string;
  color: string;
  blurb: string;
  points: string[];
  projectCount: number;
}

export interface StatInfo {
  value: number;
  label: string;
  sub: string;
  suffix: string;
}

const FIELD_PALETTE = ["#7c3aed", "#c2410c", "#0f766e", "#b45309", "#1d4ed8", "#be185d", "#15803d", "#6d28d9"];

/** Keep each known field's established colour; new fields take the
 * next palette colour by position. */
const KNOWN_FIELD_COLORS: Record<string, string> = {
  blockchain: "#7c3aed",
  "full-stack": "#c2410c",
  "full stack": "#c2410c",
  "data engineering": "#0f766e",
};

export function displayName(data: SiteData): string {
  const raw = (data.settings.name || "").trim();
  if (!raw) return "Noushad Alam";
  // Settings store the name in caps for some designs; present it in
  // normal case where a design does not uppercase it itself.
  return raw === raw.toUpperCase()
    ? raw.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
    : raw;
}

export function nameParts(data: SiteData): { first: string; rest: string; initials: string } {
  const parts = displayName(data).split(/\s+/).filter(Boolean);
  return {
    first: parts[0] ?? "",
    rest: parts.slice(1).join(" "),
    initials: parts.map((p) => p[0]?.toUpperCase() ?? "").join("").slice(0, 2),
  };
}

function parseStat(value: string | undefined, fallback: number): number {
  const n = Number.parseInt((value ?? "").replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function statContracts(data: SiteData): number {
  return parseStat(data.settings.statContracts, 21);
}

export function statTests(data: SiteData): number {
  return parseStat(data.settings.statTests, 152);
}

interface FieldOverride {
  name?: string;
  blurb?: string;
  points?: string[];
  color?: string;
}

function fieldOverrides(data: SiteData): Map<string, FieldOverride> {
  const map = new Map<string, FieldOverride>();
  const raw = data.settings.fieldsJson;
  if (!raw) return map;
  try {
    const parsed = JSON.parse(raw) as FieldOverride[];
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (item?.name) map.set(item.name.trim().toLowerCase(), item);
      }
    }
  } catch {
    // Bad JSON in admin must never break the site — ignore overrides.
  }
  return map;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function getFields(data: SiteData): FieldInfo[] {
  const projects = [...data.featured, ...data.archive];
  const categories: string[] = [];
  for (const p of projects) {
    const c = (p.category || "").trim();
    if (c && !categories.some((x) => norm(x) === norm(c))) categories.push(c);
  }
  // No projects yet: fall back to skill categories (minus tools) so the
  // fields section is never empty.
  if (categories.length === 0) {
    for (const cat of data.skillCategories) {
      if (!/tools/i.test(cat.name)) categories.push(cat.name.replace(/\s+Development$/i, ""));
    }
  }
  const overrides = fieldOverrides(data);
  // Order: fieldsJson order first (the established field order), then
  // any new category in project order.
  const ordered = [...categories].sort((a, b) => {
    const keys = Array.from(overrides.keys());
    const ia = keys.indexOf(a.toLowerCase());
    const ib = keys.indexOf(b.toLowerCase());
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });
  return ordered.map((name, i) => {
    const inField = projects.filter((p) => norm(p.category) === norm(name));
    const override = overrides.get(name.toLowerCase());
    const skillCat = data.skillCategories.find(
      (c) => norm(c.name) === norm(name) || norm(c.name.replace(/\s+Development$/i, "")) === norm(name)
    );
    const techPoints = Array.from(new Set(inField.flatMap((p) => splitList(p.techStack)))).slice(0, 4);
    const points =
      override?.points?.filter(Boolean).slice(0, 6) ??
      (skillCat ? splitList(skillCat.skills).slice(0, 4) : techPoints);
    const blurb =
      override?.blurb?.trim() ||
      `${inField.length} ${inField.length === 1 ? "project" : "projects"} in ${name}, built and shipped end to end.`;
    return {
      name,
      color: override?.color?.trim() || (KNOWN_FIELD_COLORS[name.toLowerCase()] ?? FIELD_PALETTE[i % FIELD_PALETTE.length]),
      blurb,
      points,
      projectCount: inField.length,
    };
  });
}

export function getStats(data: SiteData): StatInfo[] {
  const fields = getFields(data);
  const s = data.settings;
  const override = (key: string, auto: number) => {
    const v = (s[key] || "").trim();
    return v ? parseStat(v, auto) : auto;
  };
  return [
    {
      value: override("statSelectedOverride", data.featured.length),
      label: settingText(data, "statSelectedLabel", "Selected projects"),
      sub: settingText(data, "statSelectedSub", "selected work"),
      suffix: "",
    },
    {
      value: override("statFieldsOverride", fields.length),
      label: settingText(data, "statFieldsLabel", "Fields"),
      sub: settingText(data, "statFieldsSub", fields.map((f) => f.name.toLowerCase()).join(" · ")),
      suffix: "×",
    },
    {
      value: statContracts(data),
      label: settingText(data, "statContractsLabel", "Smart contracts"),
      sub: settingText(data, "statContractsSub", "deployed & tested"),
      suffix: "+",
    },
    {
      value: statTests(data),
      label: settingText(data, "statTestsLabel", "Passing tests"),
      sub: settingText(data, "statTestsSub", "smart-contract test suite"),
      suffix: "",
    },
  ];
}

const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
export function numberWord(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

/** Any admin-editable text with a design default. */
export function settingText(data: SiteData, key: string, fallback: string): string {
  const v = (data.settings[key] || "").trim();
  return v || fallback;
}

/** Marquee words from admin (one per line or comma-separated); the
 * dynamic counts are always appended so numbers stay true. */
export function marqueeWords(data: SiteData): string[] {
  const raw = data.settings.marqueeWords || "";
  const words = raw.split(/[\n,]/).map((w) => w.trim()).filter(Boolean);
  const base = words.length ? words : getFields(data).map((f) => f.name);
  return [...base, `${statContracts(data)} Contracts`, `${statTests(data)} Tests`, settingText(data, "footerText", "Systems, not screens")];
}

/** Rotating role words from admin (one per line), else field-based. */
export function roleWords(data: SiteData): string[] {
  const raw = data.settings.roleWords || "";
  const words = raw.split(/[\n,]/).map((w) => w.trim()).filter(Boolean);
  if (words.length) return words;
  return [...getFields(data).map((f) => `${f.name} Developer`), "System Builder"];
}
