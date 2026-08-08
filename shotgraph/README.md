# Shotgraph

Shotgraph is a renameable, open-source production tracker for teams making film, animation, VFX, games, design, and other media. It keeps shots, assets, tasks, versions, playlists, notes, schedules, resources, publishes, and permissions connected in one production graph.

The current build is a polished local-first workspace with a native Tauri/Rust desktop shell: it works without a backend, persists the production graph in `localStorage`, supports CRUD creation and updates, queryable pages, bulk status changes, review notes and annotations, media attachments, client review shares, time logs, playlist editing, CMX3600 cut revisions, schedule scenarios, JSON backup/import, CSV exports, and a dependency-free Node server with a persistent reference REST API. Packaged builds use the operating system webview and do not require Electron or a localhost web server at runtime.

## Run it

For the supported desktop product, install Node.js 18+, Rust, and the platform prerequisites documented by Tauri, then install the CLI dependency:

```bash
npm install
npm run desktop:dev
```

Create a native release artifact with:

```bash
npm run desktop:build
# use npm run desktop:build:app for the platform application without installer bundling
```

The browser server remains an optional development and CI harness only:

```bash
npm run dev
# open http://127.0.0.1:4173
npm test
npm run build
npm run preview
```

The server exposes `GET /api/health`, collection CRUD/query routes such as `GET /api/v1.1/shots?q=craft`, `GET /api/schema`, `GET /api/export`, `POST /api/import`, and `POST /api/reset`. State is persisted to `.shotgraph/workspace.json` by default; set `SHOTGRAPH_DATA_FILE` to choose another store and `SHOTGRAPH_API_KEY` to require bearer/API-key authentication. The reference server also exposes media upload/streaming, Client Review share/unlock/decision, CMX3600 cut import, schedule generation/write-back, batch operations, and signed webhook test/delivery routes. It remains a dependency-free reference adapter so a deployment can replace the JSON store with SQL/object storage without changing the resource contract. Packaged desktop users can point Admin → Project settings at a shared API endpoint; a blank endpoint keeps that desktop workspace local.

## Rename it

The product identity is intentionally centralized. Edit [`src/config.js`](src/config.js) and change `BRAND.name`, `BRAND.shortName`, `BRAND.slug`, `BRAND.tagline`, and `BRAND.storageKey`. The UI title, metadata, download names, local persistence key, and server health response read from that configuration. Historical Flow Production Tracking / ShotGrid / Shotgun identifiers belong in compatibility adapters, not in the displayed brand.

## Included surfaces

- Overview dashboard with production pulse, attention queue, milestones, activity, and signal cards.
- My Work queue with assigned tasks, review decisions, bid/actual time logging, and weekly capacity.
- Shots, Assets, and Tasks with searchable/filterable table or thumbnail/kanban/detail views, three-key sorting, record selection, bulk status updates, bulk task-template creation, inline edits, and detail drawers.
- Versions & Review with review queue, Media App smart lists and project hierarchy, playback surface, frame-aware notes, annotations tool rail, compare/RV affordances, live sessions, and version status changes.
- Playlists with ordered review sets, smart-list affordances, client-share state, expiry, and removal/review actions.
- Schedule with draggable task Gantt, dependency warnings/push, phases/milestones timeline, booking/vacation overlays, resource-aware scenarios, and Cut/Cut Item editorial context.
- Resources with capacity/workload charts, utilization heatmap-style rows, person detail, and Crew Planning beta distinction.
- Notes & Inbox with threaded replies, internal/client note visibility, linked context, and notification state.
- Reports with production metrics, delivery health, version mix, burndown, query-field style analysis, and saved Canvas/List pages.
- Pipeline with workstation context, DCC/Publisher/Loader actions, work-file/snapshot links, Published File latest/history loading, local storage roots, media/transcode health, Toolkit context, REST/JSON:API/OAuth/Webhook/AMI surfaces, and legacy Event Daemon guidance.
- Admin with project tracking settings, schema/fields, custom entities, people/groups, permission roles, review defaults, site/security/apps controls, and the exact 59-requirement/41-screenshot Spec Coverage index.

## Architecture

The app is intentionally split into a small domain layer, a browser UI, a shared API adapter, and a native desktop shell:

- [`src/domain.js`](src/domain.js) contains pure rollups, filtering, status vocabulary, CSV generation, and utilization calculations.
- [`src/seed.js`](src/seed.js) is the replaceable demo data source. It describes a realistic episodic VFX production graph.
- [`src/store.js`](src/store.js) provides immutable-style state commits, local persistence, event notifications, import/reset, and mutations for records, notes, replies, time logs, versions, playlists, and settings.
- [`src/ui.js`](src/ui.js) renders the production surfaces and wires interaction through event delegation.
- [`src/config.js`](src/config.js) owns brand identity and navigation metadata.
- [`src/features.js`](src/features.js) contains query, CSV, CMX3600, schedule-solving, and OSF-export helpers with deterministic tests.
- [`src/remote.js`](src/remote.js) is the credential-aware shared-server adapter used by packaged desktop workspaces.
- [`server.mjs`](server.mjs) serves the app without a framework and provides persistent health, schema, workspace export/import/reset, collection CRUD/query, media, Client Review, cut, schedule, batch, and webhook endpoints.
- [`src-tauri/`](src-tauri/) contains the cross-platform Tauri 2/Rust shell, native menus, desktop window configuration, and release bundling metadata. The shell loads the built static frontend into the operating system webview; it is not an Electron wrapper.

The next backend adapter can preserve the same domain contract and replace `store.js` with a REST/SQL implementation. The seeded model deliberately mirrors the feature brief’s relational shape: a Version belongs to a Shot or Asset, Tasks belong to a parent entity, Notes point to Versions/Shots/Playlists, Playlists order Versions, phases and milestones drive planning, and Published Files retain pipeline context.

## Data safety

Use the command palette or Pipeline/Admin actions to export workspace JSON and page-level CSV files. Resetting the local workspace only clears the app’s own persistence key; it does not touch files outside the app. The reference server stores metadata in `.shotgraph/workspace.json`, which is ignored by Git; back it up or point `SHOTGRAPH_DATA_FILE` at a managed location. Uploaded media is stored as attachment data in the same reference file and should be moved to object storage for production scale. Keep metadata and media backup policies separate.

## Specification audit

The implementation matrix, verification evidence, and deliberate external-runtime boundaries are maintained in [`docs/SPEC_AUDIT.md`](docs/SPEC_AUDIT.md). The short feature map is in [`docs/FEATURE_MAP.md`](docs/FEATURE_MAP.md).

## License

MIT. See [`LICENSE`](LICENSE).
