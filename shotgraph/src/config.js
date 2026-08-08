/**
 * Product identity lives here on purpose. Change these tokens to rebrand the
 * application without searching the UI, seed data, or storage code.
 */
export const BRAND = {
  name: "Shotgraph",
  shortName: "SG",
  slug: "shotgraph",
  tagline: "Production intelligence for every frame.",
  description: "An open production graph for teams that make things.",
  legacyNames: ["Shotgun", "ShotGrid", "Flow Production Tracking"],
  storageKey: "shotgraph-local-v1",
};

export const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      ["overview", "Overview", "grid"],
      ["my-work", "My Work", "clipboard"],
    ],
  },
  {
    label: "Production",
    items: [
      ["shots", "Shots", "film"],
      ["assets", "Assets", "cube"],
      ["tasks", "Tasks", "check-square"],
      ["versions", "Versions & Review", "play"],
      ["playlists", "Playlists", "playlist"],
    ],
  },
  {
    label: "Planning",
    items: [
      ["schedule", "Schedule", "calendar"],
      ["resources", "Resources", "users"],
    ],
  },
  {
    label: "Insight",
    items: [
      ["notes", "Notes & Inbox", "message"],
      ["reports", "Reports", "chart"],
    ],
  },
  {
    label: "System",
    items: [
      ["pipeline", "Pipeline", "layers"],
      ["admin", "Admin", "settings"],
    ],
  },
];

export const ROUTE_META = {
  overview: { eyebrow: "Workspace", title: "Overview", subtitle: "The pulse of your production." },
  "my-work": { eyebrow: "Workspace", title: "My Work", subtitle: "Your assigned work, review queue, and time." },
  shots: { eyebrow: "Production", title: "Shots", subtitle: "Track every shot from brief to final." },
  assets: { eyebrow: "Production", title: "Assets", subtitle: "Reusable creative building blocks and their history." },
  tasks: { eyebrow: "Production", title: "Tasks", subtitle: "The work graph behind every deliverable." },
  versions: { eyebrow: "Production", title: "Versions & Review", subtitle: "Media, feedback, and decisions in context." },
  playlists: { eyebrow: "Production", title: "Playlists", subtitle: "Curated review sets for internal and external audiences." },
  schedule: { eyebrow: "Planning", title: "Schedule", subtitle: "Detailed tasks, phases, milestones, and dependencies." },
  resources: { eyebrow: "Planning", title: "Resources", subtitle: "Capacity, workload, and where the plan is bending." },
  notes: { eyebrow: "Insight", title: "Notes & Inbox", subtitle: "Feedback that stays attached to the work." },
  reports: { eyebrow: "Insight", title: "Reports", subtitle: "Operational signals for making the next decision." },
  pipeline: { eyebrow: "System", title: "Pipeline", subtitle: "Publishes, storage, integrations, and event health." },
  admin: { eyebrow: "System", title: "Admin", subtitle: "Schema, permissions, project rules, and automations." },
  "client-review": { eyebrow: "External review", title: "Client Review", subtitle: "A focused, permissioned review share." },
};

export const COLORS = {
  lime: "#c9f36b",
  cyan: "#73d6df",
  coral: "#ff8d73",
  amber: "#f4c96b",
  violet: "#aa96ff",
  ink: "#0d1422",
};
