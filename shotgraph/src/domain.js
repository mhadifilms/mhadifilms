export const TASK_STATUSES = ["queued", "ip", "review", "hold", "done"];
export const SHOT_STATUSES = ["ready", "ip", "review", "approved", "hold"];
export const VERSION_STATUSES = ["wip", "pending", "changes", "approved", "final"];
export const NOTE_STATUSES = ["open", "in-progress", "closed"];

export const STATUS_LABELS = {
  queued: "Queued",
  ip: "In progress",
  review: "In review",
  hold: "On hold",
  done: "Complete",
  ready: "Ready",
  approved: "Approved",
  wip: "WIP",
  pending: "Pending review",
  changes: "Changes requested",
  final: "Final",
  open: "Open",
  "in-progress": "In progress",
  closed: "Closed",
  active: "Active",
  archived: "Archived",
  beta: "Beta",
  healthy: "Healthy",
  warning: "Needs attention",
  error: "Error",
};

export const STATUS_TONES = {
  queued: "slate",
  ip: "cyan",
  review: "violet",
  hold: "coral",
  done: "lime",
  ready: "slate",
  approved: "lime",
  wip: "cyan",
  pending: "amber",
  changes: "coral",
  final: "lime",
  open: "amber",
  "in-progress": "cyan",
  closed: "slate",
  active: "lime",
  archived: "slate",
  beta: "violet",
  healthy: "lime",
  warning: "amber",
  error: "coral",
};

export const ENTITY_CONFIG = {
  projects: { singular: "Project", icon: "folder", codePrefix: "proj" },
  sequences: { singular: "Sequence", icon: "layers", codePrefix: "seq" },
  shots: { singular: "Shot", icon: "film", codePrefix: "sh" },
  assets: { singular: "Asset", icon: "cube", codePrefix: "asset" },
  levels: { singular: "Level", icon: "layers", codePrefix: "level" },
  tasks: { singular: "Task", icon: "check-square", codePrefix: "task" },
  taskTemplates: { singular: "Task Template", icon: "copy", codePrefix: "template" },
  versions: { singular: "Version", icon: "play", codePrefix: "v" },
  publishes: { singular: "Published File", icon: "package", codePrefix: "pub" },
  notes: { singular: "Note", icon: "message", codePrefix: "note" },
  playlists: { singular: "Playlist", icon: "playlist", codePrefix: "pl" },
  cuts: { singular: "Cut", icon: "film", codePrefix: "cut" },
  cutItems: { singular: "Cut Item", icon: "film", codePrefix: "cutitem" },
  phases: { singular: "Phase", icon: "calendar", codePrefix: "phase" },
  milestones: { singular: "Milestone", icon: "flag", codePrefix: "milestone" },
  bookings: { singular: "Booking", icon: "users", codePrefix: "booking" },
  pages: { singular: "Page", icon: "layout", codePrefix: "page" },
};

export const deepClone = (value) => JSON.parse(JSON.stringify(value));

export const uid = (prefix = "rec") => `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;

export const isoDate = (date = new Date()) => {
  const d = new Date(date);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const dateFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return isoDate(d);
};

export const dateLabel = (value, options = {}) => {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", ...options }).format(date);
};

export const dateTimeLabel = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
};

export const daysBetween = (start, end) => {
  const a = new Date(`${start}T12:00:00`);
  const b = new Date(`${end}T12:00:00`);
  return Math.max(1, Math.round((b - a) / 86400000));
};

export const formatHours = (hours = 0) => {
  const n = Number(hours) || 0;
  return n % 1 === 0 ? `${n}h` : `${n.toFixed(1)}h`;
};

export const formatPercent = (value = 0) => `${Math.round(Number(value) || 0)}%`;

export const statusLabel = (status) => STATUS_LABELS[status] || String(status || "Unknown");
export const statusTone = (status) => STATUS_TONES[status] || "slate";

export const fullName = (person) => person?.name || "Unassigned";

export const initials = (name = "?") => name.split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

export const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, Number(value) || 0));

export function taskProgress(tasks = []) {
  if (!tasks.length) return 0;
  return Math.round((tasks.filter((task) => task.status === "done").length / tasks.length) * 100);
}

export function parentTaskProgress(tasks, parentId) {
  return taskProgress(tasks.filter((task) => task.parentId === parentId));
}

export function getPerson(state, personId) {
  return state.people.find((person) => person.id === personId);
}

export function getShot(state, shotId) {
  return state.shots.find((shot) => shot.id === shotId);
}

export function getAsset(state, assetId) {
  return state.assets.find((asset) => asset.id === assetId);
}

export function getVersion(state, versionId) {
  return state.versions.find((version) => version.id === versionId);
}

export function getTask(state, taskId) {
  return state.tasks.find((task) => task.id === taskId);
}

export function getRecord(state, collection, id) {
  return state?.[collection]?.find((record) => record.id === id);
}

export function getRecordCollection(state, entity = "") {
  const aliases = {
    Project: "projects", Episode: "episodes", Sequence: "sequences", Scene: "scenes", Shot: "shots", Asset: "assets", Level: "levels",
    Task: "tasks", TaskTemplate: "taskTemplates", Version: "versions", PublishedFile: "publishes", Note: "notes", Playlist: "playlists",
    Cut: "cuts", CutItem: "cutItems", TimeLog: "timeLogs", Phase: "phases", Milestone: "milestones", Booking: "bookings", Person: "people",
    HumanUser: "people", Group: "groups", ClientUser: "clientUsers", Department: "departments", CustomEntity: "customEntities", Field: "schemaFields",
    Page: "pages", LocalStorage: "localStorages", PipelineConfiguration: "pipelineConfigs", Software: "software", ActionMenuItem: "actionMenuItems",
    Event: "events", Webhook: "webhooks", Delivery: "deliveries", Attachment: "attachments", ScheduleScenario: "scheduleScenarios",
    Role: "roles", MediaAsset: "mediaAssets", FileLink: "fileLinks", AssetLink: "assetLinks", ReviewSession: "reviewSessions",
    ReviewNote: "reviewNotes", Comment: "comments", TaskSubmission: "taskSubmissions", Script: "scripts", AppConfig: "appConfigs",
    WorkSchedule: "workSchedules", ValidationRule: "validationRules", Tag: "tags", OAuthClient: "oauthClients", OAuthToken: "oauthTokens", Session: "sessions",
  };
  return aliases[entity] || aliases[entity[0]?.toUpperCase() + entity.slice(1)] || entity;
}

export function recordTitle(state, entity, id) {
  const map = { shot: state.shots, asset: state.assets, task: state.tasks, version: state.versions, note: state.notes, playlist: state.playlists };
  const item = map[entity]?.find((record) => record.id === id);
  return item?.name || item?.code || item?.subject || "Unknown record";
}

export function visibleRecords(records, { query = "", status = "all", owner = "all", fields = [] } = {}) {
  const q = query.trim().toLowerCase();
  return records.filter((record) => {
    const searchable = (fields.length ? fields : Object.keys(record)).map((field) => record[field]).join(" ").toLowerCase();
    const matchesQuery = !q || searchable.includes(q);
    const matchesStatus = status === "all" || record.status === status;
    const matchesOwner = owner === "all" || record.assigneeId === owner || record.ownerId === owner || record.createdById === owner;
    return matchesQuery && matchesStatus && matchesOwner;
  });
}

export function groupBy(records, key) {
  return records.reduce((groups, record) => {
    const label = record[key] || "Unassigned";
    (groups[label] ||= []).push(record);
    return groups;
  }, {});
}

export function sortByDate(records, field = "dueDate", direction = "asc") {
  const multiplier = direction === "desc" ? -1 : 1;
  return [...records].sort((a, b) => String(a[field] || "9999").localeCompare(String(b[field] || "9999")) * multiplier);
}

export function computeKpis(state) {
  const activeTasks = state.tasks.filter((task) => task.status !== "done" && task.status !== "hold");
  const overdue = activeTasks.filter((task) => task.dueDate && task.dueDate < isoDate()).length;
  const totalBid = state.tasks.reduce((sum, task) => sum + (Number(task.bidHours) || 0), 0);
  const logged = state.timeLogs.reduce((sum, log) => sum + (Number(log.hours) || 0), 0);
  const completedShots = state.shots.filter((shot) => shot.status === "approved").length;
  const reviewVersions = state.versions.filter((version) => version.status === "pending" || version.status === "changes").length;
  return {
    activeTasks: activeTasks.length,
    overdue,
    totalBid,
    logged,
    completedShots,
    shotProgress: state.shots.length ? Math.round((completedShots / state.shots.length) * 100) : 0,
    reviewVersions,
  };
}

export function calculateUtilization(state) {
  return state.people.filter((person) => person.active !== false).map((person) => {
    const assigned = state.tasks.filter((task) => task.assigneeId === person.id && task.status !== "done");
    const workload = assigned.reduce((sum, task) => sum + (Number(task.bidHours) || Number(task.duration) || 0), 0);
    const capacity = Number(person.weeklyCapacity || 40);
    const utilization = capacity ? Math.round((workload / capacity) * 100) : 0;
    return { person, assigned, workload, capacity, utilization };
  });
}

export function csvEscape(value) {
  const text = value == null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function recordsToCsv(records, columns) {
  const header = columns.map((column) => csvEscape(column.label)).join(",");
  const rows = records.map((record) => columns.map((column) => csvEscape(typeof column.value === "function" ? column.value(record) : record[column.key])).join(","));
  return [header, ...rows].join("\n");
}

export function normalizeState(state) {
  const next = deepClone(state || {});
  next.schemaVersion ||= 2;
  next.projects ||= [];
  next.episodes ||= [];
  next.sequences ||= [];
  next.scenes ||= [];
  next.people ||= [];
  next.groups ||= [];
  next.clientUsers ||= [];
  next.departments ||= [];
  next.shots ||= [];
  next.assets ||= [];
  next.levels ||= [];
  next.tasks ||= [];
  next.taskTemplates ||= [];
  next.versions ||= [];
  next.attachments ||= [];
  next.mediaAssets ||= [];
  next.favorites ||= [];
  next.fileLinks ||= [];
  next.assetLinks ||= [];
  next.taskSubmissions ||= [];
  next.reviewSessions ||= [];
  next.reviewNotes ||= [];
  next.comments ||= [];
  next.scripts ||= [];
  next.appConfigs ||= [];
  next.workSchedules ||= [];
  next.validationRules ||= [];
  next.tags ||= [];
  next.oauthClients ||= [];
  next.oauthTokens ||= [];
  next.sessions ||= [];
  next.notes ||= [];
  next.playlists ||= [];
  next.timeLogs ||= [];
  next.activities ||= [];
  next.notifications ||= [];
  next.clientShares ||= [];
  next.clientDecisions ||= [];
  next.phases ||= [];
  next.milestones ||= [];
  next.bookings ||= [];
  next.publishes ||= [];
  next.cuts ||= [];
  next.cutItems ||= [];
  next.customEntities ||= [];
  next.schemaFields ||= [];
  next.roles ||= [];
  next.pages ||= [];
  next.localStorages ||= [];
  next.pipelineConfigs ||= [];
  next.software ||= [];
  next.actionMenuItems ||= [];
  next.events ||= [];
  next.deliveries ||= [];
  next.scheduleScenarios ||= [];
  next.following ||= [];
  next.settings ||= {};
  next.settings.enabledEntities ||= ["Project", "Episode", "Sequence", "Shot", "Asset", "Task", "Version", "PublishedFile", "Note", "Playlist", "Cut", "Phase", "Milestone", "Booking"];
  next.settings.webhooks ||= [];
  next.settings.savedFilters ||= [];
  next.settings.pageFolders ||= [];
  next.settings.taskStatuses ||= [...TASK_STATUSES];
  next.settings.versionStatuses ||= [...VERSION_STATUSES];
  next.settings.pipelineSteps ||= ["Layout", "Modeling", "Rigging", "Texturing", "Animation", "FX", "Lighting", "Compositing", "Supervision"];
  next.settings.statusCodes ||= {};
  next.settings.defaultTaskTemplateId ||= null;
  next.settings.productionGoal ||= null;
  next.settings.clientReviewDefaults ||= { password: true, expiryDays: 14, comments: true, sourceDownload: false };
  next.settings.apiEndpoint ||= "";
  next.settings.sitePreferences ||= {};
  next.settings.sitePreferences.dateFormat ||= next.settings.dateFormat || "MMM d, yyyy";
  next.settings.sitePreferences.timeFormat ||= "12-hour";
  next.settings.sitePreferences.locale ||= "en-US";
  next.settings.sitePreferences.timeZone ||= "local";
  next.settings.sitePreferences.security ||= { sessionHours: 12, ipAllowlist: [], mediaDownload: "role-controlled", sso: "not-configured" };
  next.settings.sitePreferences.notifications ||= { inApp: true, email: true, digest: "daily" };
  next.settings.sitePreferences.workDays ||= [1, 2, 3, 4, 5];
  next.settings.sitePreferences.navigation ||= { compact: false, showBeta: true };
  next.settings.sitePreferences.review ||= { defaultPlayer: next.settings.reviewDefaultPlayer || "Review", liveReviewEnabled: true, clientNotesEnabled: true };
  next.settings.sitePreferences.resource ||= { warning: next.settings.resourceWarning || 85, overload: next.settings.resourceOverload || 105 };
  next.settings.sitePreferences.auth ||= { provider: "local", ssoEnabled: false, scimEnabled: false };
  next.settings.workScheduleId ||= "workweek_standard";
  next.settings.pageFolders ||= [];
  next.settings.viewDefaults ||= {};
  next.pages = next.pages.map((page) => ({ ...page, widgets: Array.isArray(page.widgets) ? page.widgets : [], columns: Array.isArray(page.columns) ? page.columns : [], filters: page.filters || {}, sorts: Array.isArray(page.sorts) ? page.sorts : [], groupBy: page.groupBy || "", visibility: page.visibility || "all", folderId: page.folderId || null, folderIds: Array.isArray(page.folderIds) ? page.folderIds : (page.folderId ? [page.folderId] : []), viewMode: page.viewMode || page.type || "List", pinnedColumns: Array.isArray(page.pinnedColumns) ? page.pinnedColumns : [], columnWidths: page.columnWidths || {}, formatting: page.formatting || {}, savedTabs: Array.isArray(page.savedTabs) ? page.savedTabs : [], settings: page.settings || {}, retired: Boolean(page.retired) }));
  next.playlists = next.playlists.map((playlist) => ({ ...playlist, versionIds: Array.isArray(playlist.versionIds) ? playlist.versionIds : [] }));
  next.notes = next.notes.map((note) => ({ ...note, replies: Array.isArray(note.replies) ? note.replies : [], recipientIds: Array.isArray(note.recipientIds) ? note.recipientIds : [] }));
  next.people = next.people.map((person) => ({ ...person, active: person.active !== false, weeklyCapacity: Number(person.weeklyCapacity || 40) }));
  next.tasks = next.tasks.map((task) => ({ ...task, dependencyIds: Array.isArray(task.dependencyIds) ? task.dependencyIds : [], dependencyType: task.dependencyType || "finish-to-start", segments: Array.isArray(task.segments) ? task.segments : [], assigneeIds: Array.isArray(task.assigneeIds) ? task.assigneeIds : (task.assigneeId ? [task.assigneeId] : []) }));
  next.versions = next.versions.map((version) => ({ ...version, reviewerIds: Array.isArray(version.reviewerIds) ? version.reviewerIds : [], annotations: Array.isArray(version.annotations) ? version.annotations : [], attachmentIds: Array.isArray(version.attachmentIds) ? version.attachmentIds : [] }));
  next.schemaFields = next.schemaFields.map((field) => ({ ...field, required: Boolean(field.required), unique: Boolean(field.unique), editable: field.editable !== false, visible: field.visible !== false, options: Array.isArray(field.options) ? field.options : [], validation: field.validation || {}, formula: field.formula || "", query: field.query || null, summary: field.summary || null }));
  next.reviewSessions = next.reviewSessions.map((session) => ({ ...session, participantIds: Array.isArray(session.participantIds) ? session.participantIds : [], status: session.status || "scheduled", mode: session.mode || "collaboration" }));
  next.mediaAssets = next.mediaAssets.map((media) => ({ ...media, viewedByIds: Array.isArray(media.viewedByIds) ? media.viewedByIds : [], favoriteByIds: Array.isArray(media.favoriteByIds) ? media.favoriteByIds : [] }));
  next.fileLinks = next.fileLinks.map((file) => ({ ...file, platformPaths: file.platformPaths || {}, status: file.status || "unverified" }));
  next.cuts = next.cuts.map((cut) => ({ ...cut, versionIds: Array.isArray(cut.versionIds) ? cut.versionIds : [], revisionHistory: Array.isArray(cut.revisionHistory) ? cut.revisionHistory : [] }));
  next.cutItems = next.cutItems.map((item) => ({ ...item, order: Number(item.order || 0), shotId: item.shotId || item.entityId || null }));
  next.settings.webhooks = Array.isArray(next.settings.webhooks) ? next.settings.webhooks : [];
  return next;
}
