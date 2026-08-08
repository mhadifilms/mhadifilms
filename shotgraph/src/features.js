import { daysBetween, isoDate, uid } from "./domain.js";

export const FIELD_TYPES = [
  "Text", "Text Area", "Number", "Percent", "Currency", "Checkbox", "Date", "Date and Time",
  "Duration", "Status", "Entity", "Multi-Entity", "URL", "File", "Image", "Timecode", "Formula",
  "Query", "Summary",
];

export const ENTITY_COLLECTIONS = {
  Project: "projects", Episode: "episodes", Sequence: "sequences", Scene: "scenes", Shot: "shots", Asset: "assets",
  Level: "levels", Task: "tasks", TaskTemplate: "taskTemplates", Version: "versions", PublishedFile: "publishes",
  Note: "notes", Playlist: "playlists", Cut: "cuts", CutItem: "cutItems", TimeLog: "timeLogs", Phase: "phases",
  Milestone: "milestones", Booking: "bookings", Person: "people", HumanUser: "people", Group: "groups",
  ClientUser: "clientUsers", Department: "departments", CustomEntity: "customEntities", Field: "schemaFields",
  Page: "pages", LocalStorage: "localStorages", PipelineConfiguration: "pipelineConfigs", Software: "software",
  ActionMenuItem: "actionMenuItems", Event: "events", Webhook: "webhooks", Delivery: "deliveries", Attachment: "attachments",
  ScheduleScenario: "scheduleScenarios",
  Role: "roles", Delivery: "deliveries", MediaAsset: "mediaAssets", FileLink: "fileLinks", AssetLink: "assetLinks",
  ReviewSession: "reviewSessions", ReviewNote: "reviewNotes", Comment: "comments", TaskSubmission: "taskSubmissions",
  Script: "scripts", AppConfig: "appConfigs", WorkSchedule: "workSchedules", ValidationRule: "validationRules", Tag: "tags",
  OAuthClient: "oauthClients", OAuthToken: "oauthTokens", Session: "sessions",
};

export const COLLECTION_ENTITIES = Object.fromEntries(Object.entries(ENTITY_COLLECTIONS).map(([entity, collection]) => [collection, entity]));

export const FILTER_OPERATORS = [
  ["is", "is"], ["is_not", "is not"], ["contains", "contains"], ["starts_with", "starts with"],
  ["greater_than", "greater than"], ["less_than", "less than"], ["is_empty", "is empty"], ["is_not_empty", "is not empty"],
  ["in", "is one of"],
];

/**
 * Register a sync-toolkit project without importing its secret material.
 * Credentials stay in the user's secret manager/config file; Shotgraph only
 * needs the project identity and operational metadata to link the toolkit.
 */
export function sanitizeToolkitConfig(config = {}, sourcePath = "") {
  const project = config.project || {};
  const outputs = config.outputs || {};
  const projectName = String(project.show_name || "Sync Toolkit Project").trim();
  return {
    name: projectName,
    code: projectName.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "") || "SYNC_TOOLKIT",
    mode: "sync-toolkit",
    status: "active",
    source: "sync-toolkit",
    sourcePath: String(sourcePath || ""),
    project: {
      showName: projectName,
      episodeNumber: project.episode_number || "",
      projectDir: project.project_dir || "",
      googleSheetId: project.google_sheet_id || "",
      s3Bucket: project.s3_bucket || "",
      vlm: project.vlm || "",
    },
    outputs: {
      format: outputs.vfx_format || "",
      proresProfile: outputs.prores_profile || "",
      fps: Number(outputs.fps || 24),
    },
    credentialState: "external-secret-required",
    registeredAt: new Date().toISOString(),
  };
}

export function collectionForEntity(entity = "") {
  const key = String(entity).trim();
  return ENTITY_COLLECTIONS[key] || ENTITY_COLLECTIONS[key[0]?.toUpperCase() + key.slice(1)] || key;
}

export function entityForCollection(collection = "") {
  return COLLECTION_ENTITIES[collection] || collection;
}

export function valueAt(record, path = "") {
  return String(path).split(".").reduce((value, key) => value == null ? undefined : value[key], record);
}

function scalar(value) {
  if (Array.isArray(value)) return value.map(scalar).join(", ");
  if (value && typeof value === "object") return value.name || value.code || value.id || "";
  return value == null ? "" : value;
}

function normalized(value) {
  return String(scalar(value)).trim().toLowerCase();
}

export function resolveRelativeValue(value, state = {}) {
  if (value === "$current_user") return state.currentUserId;
  if (value === "$today") return isoDate();
  if (value === "$yesterday") {
    const date = new Date(`${isoDate()}T12:00:00`); date.setDate(date.getDate() - 1); return isoDate(date);
  }
  if (value === "$tomorrow") {
    const date = new Date(`${isoDate()}T12:00:00`); date.setDate(date.getDate() + 1); return isoDate(date);
  }
  if (typeof value === "string" && /^\$next_(\d+)_days$/.test(value)) {
    const date = new Date(`${isoDate()}T12:00:00`); date.setDate(date.getDate() + Number(value.match(/\d+/)?.[0] || 0)); return isoDate(date);
  }
  if (typeof value === "string" && /^\$last_(\d+)_days$/.test(value)) {
    const date = new Date(`${isoDate()}T12:00:00`); date.setDate(date.getDate() - Number(value.match(/\d+/)?.[0] || 0)); return isoDate(date);
  }
  return value;
}

export function matchesCondition(record, condition = {}, state = {}) {
  const actual = valueAt(record, condition.field || "");
  const expected = resolveRelativeValue(condition.value, state);
  const actualText = normalized(actual);
  const expectedText = normalized(expected);
  const comparable = (value) => {
    const number = Number(value);
    if (value !== "" && Number.isFinite(number)) return number;
    const date = Date.parse(String(value || ""));
    return Number.isNaN(date) ? String(value || "").toLowerCase() : date;
  };
  switch (condition.operator || "is") {
    case "is": return Array.isArray(actual) ? actual.some((item) => normalized(item) === expectedText) : actualText === expectedText;
    case "is_not": return Array.isArray(actual) ? !actual.some((item) => normalized(item) === expectedText) : actualText !== expectedText;
    case "contains": return actualText.includes(expectedText);
    case "starts_with": return actualText.startsWith(expectedText);
    case "greater_than": return comparable(actual) > comparable(expected);
    case "less_than": return comparable(actual) < comparable(expected);
    case "is_empty": return actual == null || actualText === "";
    case "is_not_empty": return actual != null && actualText !== "";
    case "in": return (Array.isArray(actual) ? actual : [actual]).some((item) => String(expected).split(",").map((value) => normalized(value)).includes(normalized(item)));
    default: return true;
  }
}

export function filterRecords(records = [], options = {}, state = {}) {
  const query = normalized(options.query || "");
  const fields = options.fields?.length ? options.fields : Object.keys(records[0] || {});
  const conditions = options.conditions || [];
  return records.filter((record) => {
    if (record.retired && options.includeRetired !== true) return false;
    const haystack = (fields || Object.keys(record)).map((field) => scalar(valueAt(record, field))).join(" ").toLowerCase();
    if (query && (options.exact ? !fields.some((field) => normalized(valueAt(record, field)) === query) : !haystack.includes(query))) return false;
    return conditions.every((condition) => matchesCondition(record, condition, state));
  });
}

export function sortRecords(records = [], sorts = []) {
  const active = sorts.filter((sort) => sort?.field).slice(0, 3);
  if (!active.length) return [...records];
  return [...records].sort((left, right) => {
    for (const sort of active) {
      const a = scalar(valueAt(left, sort.field));
      const b = scalar(valueAt(right, sort.field));
      const aNumber = Number(a); const bNumber = Number(b);
      const comparison = Number.isNaN(aNumber) || Number.isNaN(bNumber)
        ? String(a ?? "").localeCompare(String(b ?? ""), undefined, { numeric: true, sensitivity: "base" })
        : aNumber - bNumber;
      if (comparison) return comparison * (sort.direction === "desc" ? -1 : 1);
    }
    return 0;
  });
}

export function groupRecords(records = [], field = "") {
  if (!field) return [{ key: "all", label: "All records", records: [...records] }];
  const groups = new Map();
  for (const record of records) {
    const key = String(scalar(valueAt(record, field)) || "Unassigned");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  return [...groups.entries()].map(([key, grouped]) => ({ key, label: key, records: grouped }));
}

export function summarizeRecords(records = [], fields = []) {
  return fields.reduce((summary, field) => {
    const values = records.map((record) => Number(valueAt(record, field))).filter((value) => Number.isFinite(value));
    summary[field] = { count: records.length, numericCount: values.length, total: values.reduce((sum, value) => sum + value, 0), average: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0 };
    return summary;
  }, {});
}

export function statusRollup(records = [], field = "status") {
  const values = records.map((record) => valueAt(record, field)).filter(Boolean);
  if (!values.length) return "na";
  if (new Set(values).size === 1) return values[0];
  if (values.includes("ip")) return "ip";
  if (values.includes("review")) return "review";
  return values[0];
}

export function parseCsvText(text = "") {
  const rows = [];
  let row = []; let cell = ""; let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"' && text[index + 1] === '"' && quoted) { cell += '"'; index += 1; continue; }
    if (char === '"') { quoted = !quoted; continue; }
    if (char === "," && !quoted) { row.push(cell); cell = ""; continue; }
    if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell); cell = "";
      if (row.some((value) => value.trim())) rows.push(row);
      row = []; continue;
    }
    cell += char;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const headers = (rows.shift() || []).map((header) => header.trim());
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index]?.trim() || ""])));
}

function timecodeToFrames(timecode = "00:00:00:00", fps = 24) {
  const parts = String(timecode).split(":").map(Number);
  if (parts.length !== 4 || parts.some(Number.isNaN)) return 0;
  return ((parts[0] * 3600 + parts[1] * 60 + parts[2]) * fps) + parts[3];
}

export function framesToTimecode(frames = 0, fps = 24) {
  const frame = Math.max(0, Math.round(Number(frames) || 0));
  const seconds = Math.floor(frame / fps); const remainder = frame % fps;
  const hours = Math.floor(seconds / 3600); const minutes = Math.floor((seconds % 3600) / 60); const secs = seconds % 60;
  return [hours, minutes, secs, remainder].map((part) => String(part).padStart(2, "0")).join(":");
}

export function parseCmx3600(text = "", fps = 24) {
  const rows = [];
  let pendingClipName = "";
  for (const rawLine of String(text).split(/\r?\n/)) {
    const line = rawLine.trim();
    const clipMatch = line.match(/^\*\s*(?:FROM CLIP NAME|CLIP NAME)\s*:\s*(.+)$/i);
    if (clipMatch) { pendingClipName = clipMatch[1].trim(); continue; }
    const match = line.match(/^(\d{1,4})\s+(\S+)\s+(\S+)\s+(\S+)\s+(\d{2}:\d{2}:\d{2}:\d{2})\s+(\d{2}:\d{2}:\d{2}:\d{2})\s+(\d{2}:\d{2}:\d{2}:\d{2})\s+(\d{2}:\d{2}:\d{2}:\d{2})/);
    if (!match) continue;
    const [, event, reel, track, transition, sourceIn, sourceOut, recordIn, recordOut] = match;
    rows.push({ id: uid("cutitem"), event: Number(event), reel, track, transition, sourceIn, sourceOut, recordIn, recordOut, sourceInFrame: timecodeToFrames(sourceIn, fps), sourceOutFrame: timecodeToFrames(sourceOut, fps), recordInFrame: timecodeToFrames(recordIn, fps), recordOutFrame: timecodeToFrames(recordOut, fps), duration: Math.max(1, timecodeToFrames(recordOut, fps) - timecodeToFrames(recordIn, fps)), clipName: pendingClipName || reel, shotCode: pendingClipName || reel });
    pendingClipName = "";
  }
  return rows;
}

export function linkEdlItems(items = [], shots = [], versions = []) {
  return items.map((item, index) => {
    const shot = shots.find((candidate) => candidate.code === item.shotCode || candidate.name === item.clipName);
    const version = versions.find((candidate) => candidate.parentId === shot?.id && (candidate.status === "final" || candidate.status === "approved")) || versions.find((candidate) => candidate.parentId === shot?.id);
    return { ...item, id: item.id || uid("cutitem"), order: index + 1, shotId: shot?.id, versionId: version?.id, entityType: "Shot", entityId: shot?.id };
  });
}

export function compareCutItems(previous = [], next = []) {
  const previousByKey = new Map(previous.map((item) => [item.shotCode || item.reel || item.shotId, item]));
  const nextByKey = new Map(next.map((item) => [item.shotCode || item.reel || item.shotId, item]));
  const added = next.filter((item) => !previousByKey.has(item.shotCode || item.reel || item.shotId));
  const omitted = previous.filter((item) => !nextByKey.has(item.shotCode || item.reel || item.shotId));
  const changed = next.filter((item) => {
    const old = previousByKey.get(item.shotCode || item.reel || item.shotId);
    return old && (old.recordIn !== item.recordIn || old.recordOut !== item.recordOut || old.versionId !== item.versionId);
  });
  return { added, omitted, changed, moved: next.filter((item, index) => previous.findIndex((old) => (old.shotCode || old.reel || old.shotId) === (item.shotCode || item.reel || item.shotId)) !== index), counts: { added: added.length, omitted: omitted.length, changed: changed.length } };
}

export function buildCutRevision({ name, code, fps = 24, edlText, previousItems = [], shots = [], versions = [], baseLayerVersionId = "", parentId = "" }) {
  const rawItems = parseCmx3600(edlText, Number(fps) || 24);
  const items = linkEdlItems(rawItems, shots, versions);
  return { cut: { id: uid("cut"), name, code, fps: Number(fps) || 24, format: "CMX3600", parentId, status: "active", updatedAt: new Date().toISOString(), baseLayerVersionId, versionIds: [...new Set(items.map((item) => item.versionId).filter(Boolean))] }, items, changeReport: compareCutItems(previousItems, items) };
}

function addDays(date, amount) {
  const next = new Date(`${date}T12:00:00`); next.setDate(next.getDate() + amount); return isoDate(next);
}

export function solveSchedule(tasks = [], people = [], options = {}) {
  const startDate = options.startDate || isoDate();
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const pending = new Map(tasks.map((task) => [task.id, task]));
  const ordered = [];
  while (pending.size) {
    let ready = [...pending.values()].filter((task) => (task.dependencyIds || []).every((dependencyId) => !pending.has(dependencyId)));
    if (!ready.length) ready = [...pending.values()].sort((a, b) => String(a.id).localeCompare(String(b.id))).slice(0, 1);
    ready.sort((a, b) => (Number(b.priority === "high") - Number(a.priority === "high")) || String(a.dueDate || "").localeCompare(String(b.dueDate || "")));
    for (const task of ready) { pending.delete(task.id); ordered.push(task); }
  }
  const busy = new Map();
  const planned = [];
  for (const task of ordered) {
    const personId = task.assigneeId || people.find((person) => person.active !== false)?.id || "unassigned";
    const inferredDuration = Number(task.duration) || (task.startDate && task.dueDate ? daysBetween(task.startDate, task.dueDate) + 1 : 1);
    const duration = Math.max(1, Number.isFinite(inferredDuration) ? inferredDuration : 1);
    const predecessorDates = (task.dependencyIds || []).map((id) => planned.find((plannedTask) => plannedTask.id === id)?.dueDate || byId.get(id)?.dueDate).filter(Boolean);
    const dependencyStart = predecessorDates.length ? predecessorDates.sort().at(-1) : "";
    const earliest = dependencyStart ? addDays(dependencyStart, 1) : (task.earliestStart || task.startDate || startDate);
    const cursor = busy.get(personId) || startDate;
    const start = cursor > earliest ? cursor : earliest;
    const due = addDays(start, duration - 1);
    busy.set(personId, addDays(due, 1));
    planned.push({ ...task, assigneeId: personId, startDate: start, dueDate: due, duration, scenarioOriginalStart: task.startDate, scenarioOriginalDue: task.dueDate });
  }
  return { id: uid("scenario"), name: options.name || "Generated schedule", status: "draft", generatedAt: new Date().toISOString(), startDate, tasks: planned, constraints: options.constraints || {}, resources: people.map((person) => ({ personId: person.id, capacity: person.weeklyCapacity || 40 })) };
}

export function compareScheduleScenarios(left = {}, right = {}) {
  const leftTasks = new Map((left.tasks || []).map((task) => [task.id, task]));
  const rightTasks = new Map((right.tasks || []).map((task) => [task.id, task]));
  const changes = [];
  for (const [id, task] of rightTasks) {
    const old = leftTasks.get(id);
    if (!old) changes.push({ id, type: "added", task });
    else if (old.startDate !== task.startDate || old.dueDate !== task.dueDate || old.assigneeId !== task.assigneeId) changes.push({ id, type: "changed", task, previous: old });
  }
  for (const [id, task] of leftTasks) if (!rightTasks.has(id)) changes.push({ id, type: "removed", task });
  return { changes, changedCount: changes.filter((change) => change.type === "changed").length, addedCount: changes.filter((change) => change.type === "added").length, removedCount: changes.filter((change) => change.type === "removed").length };
}

export function toOsf(scenario = {}) {
  return { format: "open-scheduling-format", version: "1.0", name: scenario.name, generatedAt: scenario.generatedAt, tasks: (scenario.tasks || []).map((task) => ({ id: task.id, name: task.name, resourceId: task.assigneeId, start: task.startDate, finish: task.dueDate, duration: task.duration, priority: task.priority, dependencies: task.dependencyIds || [] })), resources: scenario.resources || [], constraints: scenario.constraints || {} };
}

/**
 * The following helpers deliberately stay dependency-free. They are shared by
 * the browser workspace, the reference REST service, and Toolkit adapters so
 * importing or editing a record has the same semantics in every client.
 */

export function schemaFieldDefaults(field = {}) {
  return {
    code: field.code || "",
    name: field.name || field.code || "Field",
    type: field.type || "Text",
    required: Boolean(field.required),
    unique: Boolean(field.unique),
    editable: field.editable !== false,
    visible: field.visible !== false,
    options: Array.isArray(field.options) ? field.options : [],
    defaultValue: field.defaultValue ?? "",
    validation: field.validation || {},
    formula: field.formula || "",
    query: field.query || null,
    summary: field.summary || null,
  };
}

function parseNumber(value) {
  if (value === "" || value == null) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function evaluateFormula(formula = "", record = {}, state = {}) {
  const source = String(formula || "").trim();
  if (!source) return "";
  const expression = source.replace(/\{([^}]+)\}/g, (_, path) => {
    const value = valueAt(record, path.trim());
    return typeof value === "number" ? String(value) : JSON.stringify(value == null ? "" : value);
  });
  if (/[^\d\s+\-*/().%"'a-zA-Z_]/.test(expression)) return "";
  try {
    // Formula fields are intentionally limited to arithmetic and literals.
    // Do not expose arbitrary JavaScript or object access to user data.
    // eslint-disable-next-line no-new-func
    return Function(`"use strict"; return (${expression});`)();
  } catch {
    return expression.replace(/^['"]|['"]$/g, "");
  }
}

export function validateRecord(record = {}, fields = [], state = {}, collection = []) {
  const errors = [];
  const warnings = [];
  for (const rawField of fields) {
    const field = schemaFieldDefaults(rawField);
    const value = valueAt(record, field.code);
    if (field.required && (value == null || normalized(value) === "")) errors.push({ code: field.code, message: `${field.name} is required` });
    if (field.unique && normalized(value) && collection.some((candidate) => candidate.id !== record.id && normalized(candidate[field.code]) === normalized(value))) errors.push({ code: field.code, message: `${field.name} must be unique` });
    if (field.options.length && value != null && normalized(value) && !(Array.isArray(value) ? value : [value]).every((item) => field.options.map(normalized).includes(normalized(item)))) errors.push({ code: field.code, message: `${field.name} must use a configured option` });
    const validation = field.validation || {};
    const number = parseNumber(value);
    if (number != null && validation.min != null && number < Number(validation.min)) errors.push({ code: field.code, message: `${field.name} is below its minimum` });
    if (number != null && validation.max != null && number > Number(validation.max)) errors.push({ code: field.code, message: `${field.name} is above its maximum` });
    if (validation.pattern && value != null) {
      try { if (!new RegExp(validation.pattern).test(String(value))) errors.push({ code: field.code, message: `${field.name} does not match its validation pattern` }); }
      catch { warnings.push({ code: field.code, message: `Validation pattern for ${field.name} is invalid` }); }
    }
    if (field.type === "Formula" && field.formula) {
      const result = evaluateFormula(field.formula, record, state);
      if (result === "") warnings.push({ code: field.code, message: `${field.name} formula could not be evaluated` });
    }
  }
  return { valid: errors.length === 0, errors, warnings };
}

function normalizeImportKey(value) {
  return String(value || "").trim().replace(/[\s-]+/g, "_").replace(/[^a-zA-Z0-9_]/g, "").toLowerCase();
}

export function buildImportPlan(rows = [], { entity = "Shot", fields = [], collection = [], state = {}, uniqueField = "code", linkFields = [], thumbnailFields = [] } = {}) {
  const fieldByKey = new Map(fields.flatMap((field) => [
    [normalizeImportKey(field.code), field],
    [normalizeImportKey(field.name), field],
    [normalizeImportKey(String(field.code || "").replace(/^sg_/, "").replace(/_(list|number|text|date|entity|file|image)$/, "")), field],
  ].filter(([key]) => key)));
  const keys = [...new Set(rows.flatMap((row) => Object.keys(row).map(normalizeImportKey)))];
  const mapping = Object.fromEntries(keys.map((key) => [key, fieldByKey.get(key)?.code || key]));
  const planned = [];
  const errors = [];
  const warnings = [];
  for (const [index, raw] of rows.entries()) {
    const record = {};
    for (const [rawKey, rawValue] of Object.entries(raw)) {
      const target = mapping[normalizeImportKey(rawKey)] || normalizeImportKey(rawKey);
      record[target] = rawValue;
    }
    const unique = uniqueField ? collection.find((item) => normalized(item[uniqueField]) === normalized(record[uniqueField])) : null;
    const links = {};
    for (const linkField of linkFields) {
      const rawValue = record[linkField.code || linkField];
      if (!rawValue) continue;
      const candidates = Array.isArray(rawValue) ? rawValue : String(rawValue).split(/[;,]/).map((value) => value.trim()).filter(Boolean);
      const linked = candidates.map((value) => {
        const targetCollection = state[linkField.collection] || [];
        return targetCollection.find((item) => [item.id, item.code, item.name].some((key) => normalized(key) === normalized(value)));
      });
      if (linked.some(Boolean)) links[linkField.code || linkField] = linked.filter(Boolean).map((item) => item.id);
      if (linked.some((item) => !item)) warnings.push({ row: index + 2, field: linkField.code || linkField, message: "One or more linked records could not be resolved" });
    }
    for (const field of thumbnailFields) {
      const value = record[field.code || field];
      if (value) record.thumbnail = record.thumbnail || value;
    }
    Object.assign(record, links);
    const validation = validateRecord(record, fields, state, collection);
    validation.errors.forEach((error) => errors.push({ row: index + 2, ...error }));
    validation.warnings.forEach((warning) => warnings.push({ row: index + 2, ...warning }));
    planned.push({ row: index + 2, action: unique ? "update" : "create", id: unique?.id || null, record, validation });
  }
  return { entity, mapping, rows: planned, errors, warnings, summary: { create: planned.filter((row) => row.action === "create").length, update: planned.filter((row) => row.action === "update").length, errors: errors.length, warnings: warnings.length } };
}

export function dependencyViolations(tasks = []) {
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const violations = [];
  for (const task of tasks) {
    for (const dependencyId of task.dependencyIds || []) {
      const dependency = byId.get(dependencyId);
      if (!dependency) { violations.push({ type: "missing", taskId: task.id, dependencyId, message: "Dependency record is missing" }); continue; }
      if (dependency.dueDate && task.startDate && dependency.dueDate >= task.startDate) violations.push({ type: "overlap", taskId: task.id, dependencyId, message: `${dependency.code || dependency.name} finishes on or after this task starts` });
      if (dependency.status === "hold" && task.status !== "done") violations.push({ type: "blocked", taskId: task.id, dependencyId, message: `${dependency.code || dependency.name} is on hold` });
    }
  }
  return violations;
}

export function pushDependentDates(tasks = [], taskId, startDate, dueDate) {
  const next = tasks.map((task) => ({ ...task }));
  const byId = new Map(next.map((task) => [task.id, task]));
  const changed = [];
  const queue = [{ id: taskId, dueDate }];
  while (queue.length) {
    const current = queue.shift();
    for (const task of next.filter((candidate) => candidate.dependencyIds?.includes(current.id))) {
      const duration = Math.max(1, Number(task.duration || 1));
      const nextStart = addDays(current.dueDate, 1);
      const nextDue = addDays(nextStart, duration - 1);
      if (task.startDate < nextStart || task.dueDate < nextDue) {
        Object.assign(task, { startDate: nextStart, dueDate: nextDue });
        changed.push(task.id);
        queue.push({ id: task.id, dueDate: nextDue });
      }
    }
  }
  return { tasks: next, changed };
}

export function buildResourcePlan(state = {}, { startDate = isoDate(), days = 14, projectIds = [], departmentIds = [], includeCompleted = false } = {}) {
  const people = (state.people || []).filter((person) => person.active !== false && (!departmentIds.length || departmentIds.includes(person.departmentId) || departmentIds.includes(person.department)));
  const tasks = (state.tasks || []).filter((task) => includeCompleted || task.status !== "done").filter((task) => !projectIds.length || projectIds.includes(task.projectId || state.activeProjectId));
  const dates = Array.from({ length: Math.max(1, Number(days) || 1) }, (_, index) => addDays(startDate, index));
  const rows = people.map((person) => {
    const capacityPerDay = Number(person.dailyCapacity || person.weeklyCapacity || 40) / (person.dailyCapacity ? 1 : 5);
    const assigned = tasks.filter((task) => task.assigneeId === person.id || task.assigneeIds?.includes(person.id));
    const days = dates.map((date) => {
      const active = assigned.filter((task) => task.startDate <= date && task.dueDate >= date);
      const workload = active.reduce((sum, task) => sum + ((Number(task.bidHours || task.duration || 0) / Math.max(1, daysBetween(task.startDate || date, task.dueDate || date)))), 0);
      return { date, capacity: capacityPerDay, workload: Math.round(workload * 10) / 10, utilization: capacityPerDay ? Math.round(workload / capacityPerDay * 100) : 0, taskIds: active.map((task) => task.id) };
    });
    return { personId: person.id, department: person.department, capacity: Number(person.weeklyCapacity || 40), days, assignedTaskIds: assigned.map((task) => task.id) };
  });
  return { startDate, endDate: dates.at(-1), days: dates, rows, unassigned: tasks.filter((task) => !task.assigneeId).map((task) => task.id) };
}

export function analyzePage(page = {}, state = {}) {
  const conditions = page.filters?.conditions || page.conditions || [];
  const widgets = page.widgets || [];
  const queryFields = conditions.filter((condition) => state.schemaFields?.find((field) => field.code === condition.field)?.type === "Query").length;
  const linkedFields = conditions.filter((condition) => String(condition.field || "").includes(".")).length;
  const warnings = [];
  if (queryFields > 2) warnings.push("Multiple query fields can increase load time");
  if (linkedFields > 3) warnings.push("Deep linked-field filters may be expensive");
  if (widgets.length > 8) warnings.push("Canvas contains many widgets");
  if (page.type === "Canvas" && widgets.includes("web")) warnings.push("Embedded web pages depend on iframe/authentication policy");
  return { pageId: page.id, score: Math.max(0, 100 - queryFields * 12 - linkedFields * 8 - Math.max(0, widgets.length - 6) * 5), queryFields, linkedFields, widgetCount: widgets.length, warnings };
}

export function mediaSmartLists(state = {}, currentUserId = "") {
  const versions = state.versions || [];
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 30);
  return {
    all: versions,
    myVersions: versions.filter((version) => version.createdById === currentUserId),
    lastImport: versions.filter((version) => version.mediaSource === "api-upload" || version.mediaSource === "local-file").slice(0, 50),
    unviewed: versions.filter((version) => !version.viewed),
    recent: versions.filter((version) => new Date(version.submittedAt || version.createdAt || 0) >= cutoff).slice(0, 50),
    favorites: versions.filter((version) => version.favorite || state.favorites?.some((item) => item.entityType === "Version" && item.entityId === version.id)),
  };
}

export function buildTimeSeries(records = [], { dateField = "createdAt", valueField = "count", groupField = "status", startDate = "", endDate = "" } = {}) {
  const grouped = new Map();
  for (const record of records) {
    const date = String(record[dateField] || "").slice(0, 10);
    if (!date || (startDate && date < startDate) || (endDate && date > endDate)) continue;
    const group = String(record[groupField] || "Unassigned");
    const key = `${date}::${group}`;
    grouped.set(key, (grouped.get(key) || 0) + (valueField === "count" ? 1 : Number(record[valueField] || 0)));
  }
  return [...grouped.entries()].map(([key, value]) => { const [date, group] = key.split("::"); return { date, group, value }; }).sort((a, b) => a.date.localeCompare(b.date));
}
