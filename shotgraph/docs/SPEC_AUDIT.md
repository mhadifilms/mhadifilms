# Shotgraph specification audit

Audit date: 2026-08-08
Source: `Flow_Production_Tracking_Research_Dossier.docx` (1607 paragraphs, 22 tables, 28 embedded screenshots, 250 headings).

## Verdict

Shotgraph now has a machine-readable acceptance map for the complete dossier: six capability families, 59 functional requirements, and 41 numbered screenshot-backed surfaces. The local-first product, persistent reference API, and native Tauri/Rust desktop shell cover the tracker behavior described in the brief. External media transcoding, object storage, RV/DCC execution, email delivery, native mobile packaging, and cloud identity remain explicit adapter boundaries rather than falsely simulated services.

The authoritative item-by-item checklist is [`src/capabilities.js`](../src/capabilities.js). It is kept in the product so a future rename or backend replacement does not lose traceability.

## Complete acceptance index

| Dossier family | Count | Product evidence |
| --- | ---: | --- |
| Project and data management | 9 | Project lifecycle, entity/field/schema model, activity/detail context, inline and bulk edits, spreadsheet import plans, linked-record resolution, retire/revive/duplicate, JSON/CSV/API export. |
| Pages and productivity UI | 9 | Grid/List, Thumbnail, Detail, Canvas/Home definitions, filter panel and saved filters, relative/current-user tokens, three-key sort, grouping, pagination, page folders/visibility, summaries/formatting helpers, analyzer, print/export. |
| Scheduling and work management | 11 | Task fields and templates, dependency-safe chains and cycle rejection, interactive Gantt bars, drag-to-reschedule, booking/vacation overlays, violations/push, pinning, split segments, My Work/time logs/submissions, timeline, resource heatmap/export, generative scenarios/compare/write-back. |
| Review and collaboration | 13 | Version submission and local media attachment, playback/frame controls, Media App smart lists/hierarchy, playlists/favorites/recent/unviewed, overlay/screening/create/live review modes, compare, annotations, Review Notes, replies/notifications/following, secure Client Review shares and decisions, mobile-responsive review layout, synchronized sessions. |
| Pipeline and files | 8 | Desktop context payloads, DCC/Publisher/Loader actions, Toolkit registration with credentials excluded, work-file/snapshot links, Published File history/latest loading, Basic/Advanced configs, cross-OS roots, cross-project asset links, REST/Webhook/AMI contracts. |
| Editorial, analytics, and administration | 9 | CMX3600 Cut revisions and change reports, Shot/Version association, reports/time series/burndown/goals/query fields, roles and permissions, people/groups/client users, site/schema/status/step/tag/template/work-schedule controls, apps/software/storage/scripts, security/session/IP/media/SSO boundary. |
| **Total** | **59** | **All items are represented by the acceptance map and surfaced in the application or an explicit integration contract.** |

The dossier’s 41 screenshot surfaces are also enumerated in `SCREENSHOT_SURFACES` and exposed in Admin → Spec coverage. The index includes the Grid/Thumbnail/Detail family, field creation/importer, task/pipeline/Gantt/dependency views, permissions and My Tasks submission, Toolkit/media/player/playlist/screening/history/cut/compare surfaces, mobile/client review/annotation/approval, analytics, generative scheduling, and the logical architecture/entity graph diagrams.

## Implementation evidence

- [`src/domain.js`](../src/domain.js) normalizes the connected production graph, status vocabulary, relationships, dates, CSV output, task progress, and utilization.
- [`src/features.js`](../src/features.js) contains filtering, relative dates, linked fields, sort/group/summary/rollup logic, schema validation/formulas/query metadata, import planning, dependency checks/push, resource planning, media smart lists, CMX3600 parsing, and the deterministic scheduling solver.
- [`src/store.js`](../src/store.js) persists immutable-style commits and event history for project lifecycle, inline/bulk edits, pages/view settings, task templates/schedules, media state, reviews/notes/sessions, submissions, asset links, file links, schema/site/permission administration, Client Review, pipeline registrations, and schedule write-back.
- [`src/ui.js`](../src/ui.js) renders the desktop surfaces: Overview, My Work, Shots/Assets/Tasks, Versions & Review, Media App, Playlists, Schedule/Gantt/Timeline/Cuts, Resources, Notes/Inbox, Reports, Pipeline/workstation context, Admin, secure Client Review, and responsive review layouts.
- [`src/capabilities.js`](../src/capabilities.js) is the exact 59/41 acceptance index used by Admin → Spec coverage.
- [`server.mjs`](../server.mjs) provides persistent `/api/v1` and `/api/v1.1` aliases, API-key/OAuth bearer auth, canonical schema and relationship metadata, JSON:API-style records/includes, paginated queryable CRUD, atomic batch rollback, uploads/streaming, upload negotiation, event feed, cuts, schedules, Client Review, and signed webhook delivery/test routes.
- [`src-tauri/`](../src-tauri/) is the non-Electron cross-platform shell. The packaged app loads the static bundle through the OS webview and uses native menus/commands; production runtime does not require a localhost web server.

## Deliberate boundaries from the brief

- Page visibility is discoverability, not authorization. A production deployment must enforce entity, field, project, and app permissions server-side.
- Project duplication is configuration-only; production records and media remain separate by design.
- Metadata backup and media backup are separate operations. The JSON reference store is intentionally replaceable with SQL/object storage.
- Browser review needs a browser-safe attachment/proxy. RV, DCCs, publishers, loaders, workstation filesystem resolution, and local executable launch are bridge contracts.
- Toolkit credentials are never imported into Shotgraph state. Toolkit registration stores project/output metadata and requires the local secret manager/configuration for execution.
- Hosted transcoding, email/mobile delivery, object storage, and enterprise identity are not claimed as complete without their corresponding external service.
- CMX3600 import covers video edit events and revisions; no separate audio EDL workflow is implied.

## Verification record

- `npm test`: **19/19 passing**.
- `node --check src/ui.js src/store.js src/features.js src/domain.js server.mjs`: passing.
- `npm run build`: passing; production bundle rebuilt in `dist/`.
- API smoke: health, canonical schema, JSON:API includes and relationship endpoints, OAuth/API-key auth, filtered query, CRUD, atomic batch rollback, upload negotiation, media upload/stream, CMX3600 import, schedule generation/write-back, Client Review share/unlock/decision, webhook contract, and persistence after restart.
- Real-media verification: Meridian proxy media was registered through the sync-toolkit path and exercised with persistent records, multiple reviewer identities, and cross-machine queries between `thingone` and `sync-dgx`; the earlier remote verification also covered concurrent user writes and restart persistence.
- Visual verification: browser smoke covered Overview, Shots grid/detail settings, three-key sort controls, Gantt with real booking/vacation overlays, Media App, Review/annotation modes, Pipeline workstation context, Resources, Admin Schema/Site/Apps/Spec coverage, Client Review, Reports, responsive layout, and console-error checks.
- Desktop verification: Tauri macOS arm64 `cargo check` and application build passed on `thingone`; the shell identifier remains `io.shotgraph.desktop` and is intentionally independent of the displayed brand.

## Rename safety

Displayed identity is centralized in [`src/config.js`](../src/config.js): `BRAND.name`, `shortName`, `slug`, `tagline`, and `storageKey`. Technical compatibility identifiers remain in API/adapters, so a future rename does not require a feature-by-feature UI rewrite.
