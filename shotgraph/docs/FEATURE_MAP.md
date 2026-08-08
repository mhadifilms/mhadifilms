# Shotgraph feature map

This is the implementation map for the Flow Production Tracking research dossier that seeded the product brief. The goal is traceability: the UI groups related workflows, while the underlying state keeps them connected. For the full acceptance audit and explicit adapter boundaries, see [`SPEC_AUDIT.md`](SPEC_AUDIT.md).

| Brief capability family | Shotgraph surface | Current implementation |
| --- | --- | --- |
| Configurable production graph | Shots, Assets, Tasks, Versions, Notes, Playlists, Pipeline, Admin | Shared IDs, linked drawers, create/update/retire/unretire/duplicate, event history, JSON/CSV/API persistence |
| Project/data management | Overview, Admin → Project settings | Create/switch/archive/unarchive, config-only duplication, dates, enabled entities, review defaults, custom vocabulary |
| Pages, grids, filters, layouts | Shots / Assets / Tasks / Reports / Admin → Pages | Search, exact and numeric/date conditions, relative dates, saved filters, three-key sort, grouping/pagination, list/grid/thumbnail/detail/kanban, summaries/rollups, widget definitions, page analyzer/print |
| Schema and fields | Admin → Schema | Field catalog, standard/custom origin, visibility controls, custom entities, stable-code governance warning |
| Import/export lifecycle | Pipeline, command palette, page toolbars, server API | CSV preview/import/upsert, JSON workspace export/import, page CSV, API export/batch/reset, persistent JSON server |
| Tasks and pipeline steps | Tasks, My Work, detail drawers | Parent, assignee, step/status, dates/duration/bid/actual, time logs, bulk status, templates, dependency chains, cycle rejection, splits |
| Gantt and timeline | Schedule → Task Gantt / Project Timeline | Date grid, draggable persisted task bars, dependency counts/violations/push, pinning, phases, milestones, booking/vacation overlays, Project Timeline beta label |
| Resource Planning / Crew Planning | Resources | Capacity/workload/utilization, person detail, heatmap-style rows, bookings tab with beta distinction, CSV export |
| Versions and media | Versions & Review | Submission, local media attachment/object URL, video controls, frame metadata/scrub, status/viewed state, annotations and attachment records |
| Playlists and Client Review | Playlists / `/review/:token` | Ordered versions, shares, password/expiry/branding/comments/download policy, client unlock/comments/approve/request changes, server share contract |
| Notes and Inbox | Notes & Inbox, Review player | Linked threads, recipients, replies, frame references, internal/client note treatment, follow state, event history |
| Review / RV / compare | Review player | Annotation rail, compare, frame navigation, local media, explicit RV/workstation bridge action |
| Publishing and DCC integration | Pipeline + server API | Published File metadata/history/dependencies, latest/older Loader actions, DCC/Publisher/Loader context payloads, work-file/snapshot links, local roots/config, Toolkit context, REST v1.1/JSON:API/OAuth, Webhooks/HMAC/delivery records, AMI/action-menu contracts, legacy daemon guidance |
| Editorial cut workflows | Schedule → Cuts & Editorial / `POST /api/cuts/import` | CMX3600 parser, Cut/Cut Item revisions, base layer, Shot linkage, omit/reinstate/change report, revision compare |
| Reports and analytics | Reports | Live task/review/bid metrics, status rollups, burndown goal, pipeline-step query, saved pages, export |
| People and permissions | Admin → People / Permissions | Roles, project membership, groups/client users, capacity, persisted permission toggles, API-key boundary |
| Security and governance | Admin / Pipeline / server | Client share policy, status-code warning, page/data security distinction, auth/CORS, API-key/OAuth, canonical schema/relationship contract, persistent export/reset, webhook health |

## Deliberate compatibility decisions

- The displayed brand is `Shotgraph`, but technical compatibility names can be added later without changing persisted entity codes or API routes.
- Review, Overlay Player, Screening Room, RV, and Client Review are shown as complementary surfaces. The app does not collapse local high-resolution review into browser proxy playback.
- The exact dossier index is six families / 59 requirements / 41 screenshot surfaces in [`src/capabilities.js`](../src/capabilities.js) and Admin → Spec coverage.
- Project Timeline, Crew Planning, Resource Planning, Task Gantt, and Generative Scheduling are separate planning questions, not a single ambiguous “schedule” object.
- Page visibility and navigation are separate from data security. The Admin copy makes that distinction explicit before a backend is connected.
- A backend adapter should preserve old technical field identifiers where integrations rely on them and treat status codes as contracts.
- Local storage is a complete functional mode, while the reference Node server supplies persistence and integration endpoints for desktop clients. The packaged Tauri/Rust shell uses the operating system webview and does not require Electron or localhost at runtime. Hosted transcoding, object storage, workstation DCC/RV execution, email delivery, native mobile packaging, and cloud-scale identity/authorization remain explicit adapter boundaries rather than simulated “ready” labels.
