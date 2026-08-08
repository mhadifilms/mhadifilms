import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { BRAND } from "./src/config.js";
import { createSeedState } from "./src/seed.js";
import { normalizeState, uid } from "./src/domain.js";
import { buildCutRevision, collectionForEntity, entityForCollection, sanitizeToolkitConfig, solveSchedule } from "./src/features.js";

const args = process.argv.slice(2);
const rootArgIndex = args.indexOf("--root");
const root = resolve(rootArgIndex >= 0 ? args[rootArgIndex + 1] || "." : ".");
const port = Number(process.env.SHOTGRAPH_PORT || process.env.PORT || 4173);
const host = process.env.SHOTGRAPH_HOST || "127.0.0.1";
const persistencePath = resolve(process.env.SHOTGRAPH_DATA_FILE || join(process.cwd(), ".shotgraph", "workspace.json"));
const maxBody = 25_000_000;
const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".ico": "image/x-icon", ".webm": "video/webm", ".mp4": "video/mp4",
};

const collectionAliases = {
  "custom-entities": "customEntities", "schema-fields": "schemaFields", "time-logs": "timeLogs", "cut-items": "cutItems", "task-templates": "taskTemplates",
  "client-users": "clientUsers", "local-storages": "localStorages", "pipeline-configs": "pipelineConfigs", "action-menu-items": "actionMenuItems", "schedule-scenarios": "scheduleScenarios", "media-assets": "mediaAssets", "review-sessions": "reviewSessions", "review-notes": "reviewNotes", "file-links": "fileLinks", "asset-links": "assetLinks", "task-submissions": "taskSubmissions", "work-schedules": "workSchedules", "validation-rules": "validationRules", "app-configs": "appConfigs", "oauth-clients": "oauthClients", "oauth-tokens": "oauthTokens",
};
const apiCollections = new Set([
  "projects", "episodes", "sequences", "scenes", "people", "groups", "clientUsers", "departments", "shots", "assets", "levels", "tasks", "taskTemplates", "versions", "attachments", "mediaAssets", "notes", "playlists", "timeLogs", "phases", "milestones", "bookings", "publishes", "cuts", "cutItems", "customEntities", "schemaFields", "roles", "pages", "localStorages", "pipelineConfigs", "software", "actionMenuItems", "events", "deliveries", "scheduleScenarios", "reviewSessions", "reviewNotes", "comments", "fileLinks", "assetLinks", "taskSubmissions", "scripts", "appConfigs", "workSchedules", "validationRules", "tags", "oauthClients", "oauthTokens", "sessions",
]);
let apiState = createSeedState();

function getProjectBrand(state = apiState) {
  const project = state.projects?.find((item) => item.id === state.activeProjectId) || state.projects?.[0];
  return { name: project?.name || BRAND.name, color: project?.color || "#c9f36b" };
}

async function loadState() {
  try { apiState = normalizeState(JSON.parse(await readFile(persistencePath, "utf8"))); }
  catch { apiState = normalizeState(createSeedState()); await saveState(); }
}

async function saveState() {
  await mkdir(dirname(persistencePath), { recursive: true });
  await writeFile(persistencePath, JSON.stringify(apiState, null, 2));
}

function json(response, status, body, headers = {}) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*", "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS", "access-control-allow-headers": "content-type,authorization,x-api-key,x-shotgraph-user", ...headers });
  response.end(JSON.stringify(body));
}

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const candidate = normalize(join(root, decoded === "/" ? "index.html" : decoded));
  return candidate === root || candidate.startsWith(`${root}${sep}`) ? candidate : null;
}

async function readBody(request, limit = maxBody) {
  const chunks = []; let size = 0;
  for await (const chunk of request) { size += chunk.length; if (size > limit) throw new Error(`Request body exceeds the ${Math.round(limit / 1_000_000)} MB local API limit`); chunks.push(chunk); }
  if (!size) return {};
  const raw = Buffer.concat(chunks).toString("utf8");
  try { return JSON.parse(raw); } catch { throw new Error("Request body must be JSON"); }
}

function collectionFor(segment) {
  const relationshipAliases = {
    project: "projects", episode: "episodes", sequence: "sequences", scene: "scenes", shot: "shots", asset: "assets",
    level: "levels", task: "tasks", version: "versions", publish: "publishes", publishedFile: "publishes", note: "notes",
    playlist: "playlists", person: "people", humanUser: "people", assignee: "people", reviewer: "people", reviewers: "people", group: "groups", clientUser: "clientUsers",
    department: "departments", phase: "phases", milestone: "milestones", booking: "bookings", parent: "shots", parents: "shots",
  };
  const normalized = String(segment || "").trim();
  const collection = collectionAliases[normalized] || relationshipAliases[normalized] || relationshipAliases[normalized.toLowerCase()] || collectionForEntity(normalized) || normalized;
  return apiCollections.has(collection) ? collection : null;
}

function recordText(record) {
  return Object.values(record).flatMap((value) => Array.isArray(value) ? value : [value]).filter((value) => ["string", "number", "boolean"].includes(typeof value)).join(" ").toLowerCase();
}

function schemaPayload() {
  return {
    brand: BRAND,
    collections: [...apiCollections].map((name) => ({ name, entity: entityForCollection(name), count: Array.isArray(apiState[name]) ? apiState[name].length : 0 })),
    fields: apiState.schemaFields,
    roles: apiState.roles,
    statuses: { shot: ["ready", "ip", "review", "approved", "hold"], task: ["queued", "ip", "review", "hold", "done"], version: ["wip", "pending", "changes", "approved", "final"] },
    capabilities: { persistence: true, batch: true, uploads: true, uploadNegotiation: true, webhooks: true, cutImport: true, scheduleScenarios: true, jsonApiRelationships: true, oauth: true, auth: Boolean(process.env.SHOTGRAPH_API_KEY) },
  };
}

function requireAuth(request) {
  const expected = process.env.SHOTGRAPH_API_KEY;
  const value = request.headers["x-api-key"] || String(request.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (expected && value === expected) return true;
  if (!value) return !expected;
  const token = (apiState.oauthTokens || []).find((candidate) => candidate.token === value && (!candidate.expiresAt || new Date(candidate.expiresAt) > new Date()));
  return Boolean(token);
}

function authActor(request) {
  const value = request.headers["x-api-key"] || String(request.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const token = (apiState.oauthTokens || []).find((candidate) => candidate.token === value);
  return token?.userId || String(request.headers["x-shotgraph-user"] || "api");
}

function jsonApiRecord(collection, record, include = []) {
  if (!record) return null;
  const relationshipIds = (name) => {
    const aliases = { parent: "parentId", parents: "parentId", task: "taskId", tasks: "taskIds", reviewer: "reviewerIds", reviewers: "reviewerIds", assignee: "assigneeId", project: "projectId", sequence: "sequenceId", shot: "shotId", asset: "assetId", version: "versionId", note: "noteId", playlist: "playlistId" };
    const value = record[aliases[name] || `${name}Ids`] ?? record[`${name}Id`];
    return Array.isArray(value) ? value : value == null ? [] : [value];
  };
  const relationships = {};
  const links = {
    projects: ["projectId"], episodes: ["episodeId"], sequences: ["sequenceId"], shots: ["shotId"], assets: ["assetId"],
    tasks: ["taskId"], versions: ["versionId"], notes: ["noteId"], playlists: ["playlistId"], parents: ["parentId"], assignee: ["assigneeId"],
  };
  for (const [name, fields] of Object.entries(links)) {
    const value = fields.map((field) => record[field]).find((candidate) => candidate != null);
    if (value) relationships[name] = { data: { type: name, id: String(value) } };
  }
  for (const field of include) {
    const ids = relationshipIds(field);
    if (ids.length) relationships[field] = { data: ids.map((id) => ({ type: collectionFor(field) || field, id: String(id) })) };
  }
  const attributes = { ...record };
  delete attributes.id;
  return { type: collection, id: String(record.id), attributes, relationships, links: { self: `/api/v1.1/${collection}/${record.id}` } };
}

function wantsJsonApi(request, url) {
  return url.searchParams.get("format") === "jsonapi" || String(request.headers.accept || "").includes("application/vnd.api+json");
}

function addEvent(eventType, entityType, entityId, payload = {}, actorId = "api") {
  apiState.events ||= [];
  apiState.events.unshift({ id: uid("event"), eventType, entityType, entityId, actorId, createdAt: new Date().toISOString(), payload });
  apiState.events = apiState.events.slice(0, 500);
}

function eventPayload(eventType, record) {
  return { eventType, entityType: record.entityType || record.type, entityId: record.id, record: { id: record.id, code: record.code, name: record.name, status: record.status }, occurredAt: new Date().toISOString() };
}

function sameSecret(left, right) {
  const a = Buffer.from(String(left || "")); const b = Buffer.from(String(right || ""));
  return a.length === b.length && timingSafeEqual(a, b);
}

async function deliverWebhook(webhook, payload) {
  const body = JSON.stringify(payload);
  const signature = webhook.secret ? createHmac("sha1", webhook.secret).update(body).digest("hex") : "";
  const delivery = { id: uid("delivery"), webhookId: webhook.id, eventType: payload.eventType, createdAt: new Date().toISOString(), status: "queued", response: "" };
  apiState.deliveries ||= []; apiState.deliveries.unshift(delivery);
  if (!/^https:\/\//i.test(webhook.endpoint || "")) { delivery.status = "skipped"; delivery.response = "Endpoint is not HTTPS"; return delivery; }
  try {
    const result = await fetch(webhook.endpoint, { method: "POST", headers: { "content-type": "application/json", "x-sg-signature": signature }, body, signal: AbortSignal.timeout(6000) });
    delivery.status = result.ok ? "delivered" : "failed"; delivery.response = (await result.text()).slice(0, 100); webhook.lastDelivery = new Date().toISOString(); webhook.status = result.ok ? "healthy" : "warning";
  } catch (error) { delivery.status = "failed"; delivery.response = error.message.slice(0, 100); webhook.status = "warning"; webhook.failures = Number(webhook.failures || 0) + 1; }
  return delivery;
}

async function dispatchWebhooks(eventType, record) {
  const webhooks = apiState.settings?.webhooks || [];
  const action = eventType.split(".").at(-1);
  const collection = eventType.split(".")[0];
  const singular = collection.endsWith("ies") ? `${collection.slice(0, -3)}y` : collection.endsWith("s") ? collection.slice(0, -1) : collection;
  const aliases = new Set([eventType, `${singular}.${action}`, `${record.type || record.entityType || singular}.${action}`]);
  if (collection === "notes") aliases.add(`review.note.${action}`);
  if (collection === "versions" && action === "updated" && record.status) aliases.add("version.status.updated");
  if (collection === "tasks" && action === "updated") aliases.add("task.updated");
  if (collection === "publishes" && action === "created") aliases.add("publish.created");
  const matches = webhooks.filter((webhook) => webhook.active !== false && aliases.has(webhook.event));
  for (const webhook of matches) await deliverWebhook(webhook, eventPayload(eventType, record));
}

function sharePayload(token, unlocked = false) {
  const share = apiState.clientShares?.find((item) => item.token === token && item.active);
  if (!share) return null;
  const playlist = apiState.playlists.find((item) => item.id === share.playlistId);
  if (!playlist || (share.expiresAt && new Date(share.expiresAt) < new Date())) return null;
  const locked = Boolean(share.passwordRequired && share.passwordHash && !unlocked);
  return { share: { ...share, passwordHash: undefined, locked }, playlist: { ...playlist, versionIds: [...playlist.versionIds] }, versions: locked ? [] : playlist.versionIds.map((id) => apiState.versions.find((version) => version.id === id)).filter(Boolean).map((version) => ({ ...version, mediaUrl: undefined })) };
}

async function handleApi(request, response, url) {
  let parts = url.pathname.split("/").filter(Boolean).slice(1);
  if (parts[0] === "v1" || parts[0] === "v1.1") parts = parts.slice(1);
  const resource = parts[0] || "";
  if (request.method === "OPTIONS") { json(response, 204, {}); return true; }
  if (request.method === "POST" && resource === "oauth" && parts[1] === "token") {
    const body = await readBody(request); const clientId = String(body.client_id || process.env.SHOTGRAPH_OAUTH_CLIENT_ID || ""); const clientSecret = String(body.client_secret || process.env.SHOTGRAPH_OAUTH_CLIENT_SECRET || "");
    apiState.oauthClients ||= []; apiState.oauthTokens ||= [];
    const client = apiState.oauthClients.find((candidate) => candidate.clientId === clientId && candidate.clientSecret === clientSecret) || (process.env.SHOTGRAPH_OAUTH_CLIENT_ID && clientId === process.env.SHOTGRAPH_OAUTH_CLIENT_ID && clientSecret === process.env.SHOTGRAPH_OAUTH_CLIENT_SECRET ? { clientId, userId: body.user_id || "api", scopes: ["read", "write"] } : null);
    if (!client) { json(response, 401, { error: "Invalid OAuth client credentials" }); return true; }
    const token = uid("pat").replace("_", "-"); const refreshToken = uid("refresh").replace("_", "-"); const expiresAt = new Date(Date.now() + 3600_000).toISOString();
    apiState.oauthTokens.unshift({ id: uid("token"), token, refreshToken, clientId, userId: client.userId || body.user_id || "api", scopes: client.scopes || ["read", "write"], expiresAt, createdAt: new Date().toISOString() }); await saveState();
    json(response, 200, { access_token: token, token_type: "Bearer", expires_in: 3600, refresh_token: refreshToken, scope: (client.scopes || ["read", "write"]).join(" ") }); return true;
  }
  if (request.method === "POST" && resource === "oauth" && parts[1] === "clients") {
    if (!requireAuth(request)) { json(response, 401, { error: "Authentication required" }); return true; }
    const body = await readBody(request); apiState.oauthClients ||= []; const client = { id: uid("oauth-client"), clientId: body.clientId || uid("client").replace("_", "-"), clientSecret: body.clientSecret || uid("secret"), userId: body.userId || authActor(request), scopes: body.scopes || ["read", "write"], createdAt: new Date().toISOString() }; apiState.oauthClients.unshift(client); await saveState(); json(response, 201, { data: { ...client, clientSecret: undefined } }); return true;
  }
  if (!requireAuth(request)) { json(response, 401, { error: "Authentication required" }); return true; }
  const actorId = authActor(request);
  if (request.method === "GET" && resource === "health") { json(response, 200, { ok: true, name: BRAND.name, mode: "persistent-rest", api: "persistent-rest-v1.1", host, persistence: persistencePath, timestamp: new Date().toISOString() }); return true; }
  if (request.method === "GET" && resource === "schema") { json(response, 200, { data: schemaPayload() }); return true; }
  if (resource === "schema" && parts[1] === "fields" && (request.method === "POST" || request.method === "PATCH")) { apiState.schemaFields ||= []; const body = await readBody(request); const field = request.method === "POST" ? { ...body, id: body.id || uid("field"), origin: body.origin || "Custom", createdAt: new Date().toISOString() } : apiState.schemaFields.find((item) => item.id === parts[2]); if (!field) { json(response, 404, { error: "Schema field not found" }); return true; } if (request.method === "PATCH") Object.assign(field, body, { updatedAt: new Date().toISOString() }); else apiState.schemaFields.unshift(field); await saveState(); json(response, request.method === "POST" ? 201 : 200, { data: field }); return true; }
  if (request.method === "POST" && resource === "uploads" && parts[1] === "negotiation") { const body = await readBody(request); const uploadId = uid("upload"); const expiresAt = new Date(Date.now() + 15 * 60_000).toISOString(); json(response, 201, { data: { uploadId, versionId: body.versionId || null, fileName: body.fileName || "media", mimeType: body.mimeType || "application/octet-stream", maxBytes: maxBody, expiresAt, mode: "direct-json", uploadUrl: `/api/v1.1/media/${uploadId}` }, meta: { transcoding: "adapter-required", chunked: false } }); return true; }
  if (request.method === "GET" && resource === "events") { const after = url.searchParams.get("after"); const limit = Math.min(500, Math.max(1, Number(url.searchParams.get("limit") || 100))); const data = apiState.events.filter((event) => !after || String(event.createdAt) > after).slice(0, limit); json(response, 200, { data, meta: { next: data.at(-1)?.createdAt || null } }); return true; }
  if (request.method === "GET" && resource === "export") { json(response, 200, { data: apiState }); return true; }
  if (request.method === "POST" && resource === "reset") { apiState = normalizeState(createSeedState()); await saveState(); json(response, 200, { data: apiState }); return true; }
  if (request.method === "POST" && resource === "import") { const body = await readBody(request); apiState = normalizeState(body.data || body); await saveState(); json(response, 200, { data: apiState }); return true; }
  if (request.method === "GET" && resource === "shares" && parts[1] && !parts[2]) { const data = sharePayload(parts[1]); if (!data) { json(response, 404, { error: "Share not found or expired" }); return true; } json(response, 200, { data }); return true; }
  if (request.method === "POST" && resource === "shares" && parts[1] && parts[2] === "unlock") {
    const share = apiState.clientShares?.find((item) => item.token === parts[1] && item.active);
    if (!share || (share.expiresAt && new Date(share.expiresAt) < new Date())) { json(response, 404, { error: "Share not found or expired" }); return true; }
    const body = await readBody(request); const passwordHash = createHash("sha256").update(String(body.password || "")).digest("hex");
    if (share.passwordRequired && share.passwordHash && !sameSecret(passwordHash, share.passwordHash)) { json(response, 401, { error: "Incorrect share password" }); return true; }
    json(response, 200, { data: sharePayload(parts[1], true) }); return true;
  }
  if (request.method === "POST" && resource === "shares" && parts[1] && parts[2] === "decisions") {
    const share = apiState.clientShares?.find((item) => item.token === parts[1] && item.active); const body = await readBody(request);
    if (!share || (share.expiresAt && new Date(share.expiresAt) < new Date())) { json(response, 404, { error: "Share not found or expired" }); return true; }
    if (share.passwordRequired && share.passwordHash && !sameSecret(body.passwordHash, share.passwordHash)) { json(response, 401, { error: "Share password required" }); return true; }
    if (share.comments === false && body.decision === "comment") { json(response, 403, { error: "Comments are disabled for this share" }); return true; }
    apiState.clientDecisions ||= []; const decision = { id: uid("decision"), playlistId: share.playlistId, versionId: body.versionId, decision: body.decision || "comment", note: body.note || "", createdById: body.clientUserId || "client", createdAt: new Date().toISOString() }; apiState.clientDecisions.unshift(decision);
    if (decision.note) { apiState.notes.unshift({ id: uid("note"), subject: `Client ${decision.decision}`, body: decision.note, status: "open", clientNote: true, authorId: decision.createdById, recipientIds: [], replies: [], entityType: "Version", entityId: decision.versionId, versionId: decision.versionId, playlistId: share.playlistId, createdAt: decision.createdAt, updatedAt: decision.createdAt }); }
    addEvent("ClientDecision.created", "ClientDecision", decision.id, decision, actorId); await saveState(); json(response, 201, { data: decision }); return true;
  }
  if (request.method === "POST" && resource === "playlists" && parts[1] && parts[2] === "share") {
    const playlist = apiState.playlists.find((item) => item.id === parts[1]); if (!playlist) { json(response, 404, { error: "Playlist not found" }); return true; }
    const body = await readBody(request); const defaults = apiState.settings.clientReviewDefaults || {}; const token = uid("share").replace("_", "-"); const password = String(body.password || "");
    const share = { id: uid("share"), token, playlistId: playlist.id, createdAt: new Date().toISOString(), createdById: "api", active: true, passwordRequired: body.passwordRequired ?? defaults.password, passwordHash: password ? createHash("sha256").update(password).digest("hex") : "", comments: body.comments ?? defaults.comments, sourceDownload: body.sourceDownload ?? defaults.sourceDownload, expiresAt: body.expiryDays === 0 ? null : new Date(Date.now() + Number(body.expiryDays || defaults.expiryDays || 14) * 86400000).toISOString(), branding: body.branding || { name: getProjectBrand(apiState).name } };
    apiState.clientShares ||= []; apiState.clientShares.filter((item) => item.playlistId === playlist.id).forEach((item) => { item.active = false; }); apiState.clientShares.unshift(share); Object.assign(playlist, { shared: true, clientVisible: true, shareToken: token, expiry: share.expiresAt?.slice(0, 10) || "" }); await saveState(); json(response, 201, { data: { ...share, passwordHash: undefined }, url: `/review/${token}` }); return true;
  }
  if (request.method === "POST" && resource === "pipeline-configs" && parts[1] === "register") {
    const body = await readBody(request);
    const registration = body.registration || sanitizeToolkitConfig(body.config || body, body.sourcePath || "");
    const existing = (apiState.pipelineConfigs || []).find((item) => item.code === registration.code || (registration.sourcePath && item.sourcePath === registration.sourcePath));
    const record = existing || { id: uid("pipeline"), createdAt: new Date().toISOString() };
    Object.assign(record, registration, { updatedAt: new Date().toISOString(), registeredBy: actorId });
    apiState.pipelineConfigs ||= [];
    if (!existing) apiState.pipelineConfigs.unshift(record);
    addEvent(`PipelineConfiguration.${existing ? "updated" : "created"}`, "PipelineConfiguration", record.id, { source: "sync-toolkit", credentialsImported: false }, actorId);
    await saveState();
    json(response, existing ? 200 : 201, { data: record, security: { credentialsImported: false } }); return true;
  }
  if (request.method === "POST" && resource === "cuts" && parts[1] === "import") {
    const body = await readBody(request); const previous = apiState.cuts.find((cut) => cut.code === body.code) || apiState.cuts.find((cut) => cut.status === "active");
    const result = buildCutRevision({ ...body, previousItems: apiState.cutItems.filter((item) => item.cutId === previous?.id), shots: apiState.shots, versions: apiState.versions });
    if (previous) previous.status = "superseded";
    const cut = { ...result.cut, revision: Number(previous?.revision || 0) + 1, changeReport: result.changeReport }; apiState.cuts.unshift(cut); apiState.cutItems.push(...result.items.map((item) => ({ ...item, cutId: cut.id })));
    for (const item of result.items) { const shot = apiState.shots.find((candidate) => candidate.id === item.shotId); if (shot) Object.assign(shot, { cutId: cut.id, cutIn: item.recordInFrame, cutOut: item.recordOutFrame, cutStatus: "active" }); }
    addEvent("Cut.created", "Cut", cut.id, result.changeReport, actorId); await saveState(); json(response, 201, { data: cut, changeReport: result.changeReport }); return true;
  }
  if (request.method === "POST" && resource === "schedules" && parts[1] === "generate") { const body = await readBody(request); const scenario = solveSchedule(apiState.tasks.filter((task) => !task.retired && task.status !== "done"), apiState.people, body); apiState.scheduleScenarios ||= []; apiState.scheduleScenarios.unshift(scenario); await saveState(); json(response, 201, { data: scenario }); return true; }
  if (request.method === "POST" && resource === "schedules" && parts[1] && parts[2] === "writeback") { const scenario = apiState.scheduleScenarios.find((item) => item.id === parts[1]); if (!scenario) { json(response, 404, { error: "Scenario not found" }); return true; } for (const planned of scenario.tasks || []) { const task = apiState.tasks.find((item) => item.id === planned.id); if (task) Object.assign(task, { startDate: planned.startDate, dueDate: planned.dueDate, duration: planned.duration, assigneeId: planned.assigneeId }); } scenario.status = "implemented"; await saveState(); json(response, 200, { data: scenario }); return true; }
  if (request.method === "POST" && resource === "media") { const body = await readBody(request); if (!body.versionId || !body.data) { json(response, 400, { error: "versionId and data are required" }); return true; } const version = apiState.versions.find((item) => item.id === body.versionId); if (!version) { json(response, 404, { error: "Version not found" }); return true; } const attachment = { id: uid("attachment"), versionId: body.versionId, fileName: body.fileName || "media", fileType: body.mimeType || "application/octet-stream", size: Buffer.byteLength(body.data), dataUrl: body.data, uploadedById: "api", createdAt: new Date().toISOString() }; apiState.attachments.unshift(attachment); version.attachmentIds ||= []; version.attachmentIds.push(attachment.id); Object.assign(version, { fileName: attachment.fileName, fileType: attachment.fileType, fileSize: attachment.size, mediaSource: "api-upload" }); await saveState(); json(response, 201, { data: { ...attachment, dataUrl: undefined }, version }); return true; }
  if (request.method === "GET" && resource === "media" && parts[1] && parts[2] === "stream") { const attachment = (apiState.attachments || []).find((item) => item.id === parts[1]); if (!attachment) { json(response, 404, { error: "Media attachment not found" }); return true; } const raw = String(attachment.dataUrl || ""); const match = raw.match(/^data:([^;]+);base64,(.*)$/); const data = match ? Buffer.from(match[2], "base64") : Buffer.from(raw); response.writeHead(200, { "content-type": attachment.fileType || (match?.[1] || "application/octet-stream"), "content-length": data.length, "cache-control": "private, max-age=60", "accept-ranges": "bytes" }); response.end(data); return true; }
  if (request.method === "GET" && resource === "media" && parts[1]) { const attachment = (apiState.attachments || []).find((item) => item.id === parts[1]); if (!attachment) { json(response, 404, { error: "Media attachment not found" }); return true; } json(response, 200, { data: attachment, streamUrl: `/api/v1.1/media/${attachment.id}/stream` }); return true; }
  if (request.method === "POST" && resource === "webhooks" && parts[1] && parts[2] === "test") { const webhook = (apiState.settings?.webhooks || []).find((item) => item.id === parts[1]); if (!webhook) { json(response, 404, { error: "Webhook not found" }); return true; } const delivery = await deliverWebhook(webhook, { eventType: "webhook.test", source: BRAND.slug, sentAt: new Date().toISOString() }); await saveState(); json(response, 200, { data: delivery }); return true; }
  if (resource === "webhooks") {
    apiState.settings.webhooks ||= [];
    const webhooks = apiState.settings.webhooks; const id = parts[1];
    if (request.method === "GET") { json(response, 200, { data: id ? webhooks.find((item) => item.id === id) : webhooks, meta: { total: webhooks.length, collection: "webhooks" } }); return true; }
    if (request.method === "POST" && !id) { const body = await readBody(request); const webhook = { ...body, id: body.id || uid("webhook"), active: body.active !== false, createdAt: new Date().toISOString(), status: body.status || "healthy" }; webhooks.unshift(webhook); await saveState(); json(response, 201, { data: webhook }); return true; }
    if ((request.method === "PATCH" || request.method === "DELETE") && id) { const webhook = webhooks.find((item) => item.id === id); if (!webhook) { json(response, 404, { error: "Webhook not found" }); return true; } if (request.method === "PATCH") Object.assign(webhook, await readBody(request)); else webhook.active = false; await saveState(); json(response, 200, { data: webhook }); return true; }
  }
  if (request.method === "POST" && resource === "batch") {
    const body = await readBody(request); const operations = Array.isArray(body.operations) ? body.operations : []; const snapshot = JSON.stringify(apiState); const results = [];
    try {
      for (const operation of operations) {
        const collection = collectionFor(operation.collection || operation.entity);
        if (!collection || !Array.isArray(apiState[collection])) throw new Error(`Unknown batch collection: ${operation.collection || operation.entity}`);
        if (operation.action === "create") { const record = { ...operation.data, id: operation.data?.id || uid(collection.slice(0, 4)), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; apiState[collection].unshift(record); results.push(record); }
        else if (operation.action === "update" && operation.id) { const record = apiState[collection].find((item) => item.id === operation.id); if (!record) throw new Error(`Record not found: ${operation.id}`); Object.assign(record, operation.data || {}, { updatedAt: new Date().toISOString() }); results.push(record); }
        else if (operation.action === "retire" && operation.id) { const record = apiState[collection].find((item) => item.id === operation.id); if (!record) throw new Error(`Record not found: ${operation.id}`); record.retired = true; record.updatedAt = new Date().toISOString(); results.push(record); }
        else if (operation.action === "revive" && operation.id) { const record = apiState[collection].find((item) => item.id === operation.id); if (!record) throw new Error(`Record not found: ${operation.id}`); record.retired = false; record.updatedAt = new Date().toISOString(); results.push(record); }
        else throw new Error(`Unsupported batch operation: ${operation.action}`);
      }
    } catch (error) { apiState = normalizeState(JSON.parse(snapshot)); json(response, 422, { error: error.message, meta: { rolledBack: true } }); return true; }
    for (const record of results) addEvent(`${record.type || "record"}.batch`, record.type || "Record", record.id, { actorId }, actorId); await saveState(); json(response, 200, { data: results, meta: { count: results.length, atomic: true } }); return true;
  }

  const collection = collectionFor(resource);
  if (!collection) { json(response, 404, { error: "Unknown API resource" }); return true; }
  const records = apiState[collection];
  if (!Array.isArray(records)) { json(response, 405, { error: "Resource is not a record collection" }); return true; }
  const id = parts[1];
  if (request.method === "POST" && id && parts[2] === "revive") { const record = records.find((item) => item.id === id); if (!record) { json(response, 404, { error: "Record not found" }); return true; } record.retired = false; record.updatedAt = new Date().toISOString(); addEvent(`${collection}.revived`, collection, id, record, actorId); await saveState(); json(response, 200, { data: record }); return true; }
  if (request.method === "GET" && id && parts[2] === "relationships" && parts[3]) { const record = records.find((item) => item.id === id); if (!record) { json(response, 404, { error: "Record not found" }); return true; } const relationship = parts[3]; const aliases = { parent: "parentId", parents: "parentId", task: "taskId", tasks: "taskIds", reviewer: "reviewerIds", reviewers: "reviewerIds", assignee: "assigneeId", project: "projectId", sequence: "sequenceId", shot: "shotId", asset: "assetId", version: "versionId", note: "noteId", playlist: "playlistId" }; const value = record[aliases[relationship] || `${relationship}Ids`] ?? record[`${relationship}Id`]; const targetCollection = collectionFor(relationship) || relationship; const targetRecords = apiState[targetCollection] || []; const ids = Array.isArray(value) ? value : value == null ? [] : [value]; json(response, 200, { data: ids.map((relationshipId) => targetRecords.find((candidate) => candidate.id === relationshipId)).filter(Boolean) }); return true; }
  if (request.method === "GET") {
    if (id) { const record = records.find((item) => item.id === id); if (!record) { json(response, 404, { error: "Record not found" }); return true; } const include = (url.searchParams.get("include") || "").split(",").map((item) => item.trim()).filter(Boolean); json(response, 200, wantsJsonApi(request, url) ? { jsonapi: { version: "1.0" }, data: jsonApiRecord(collection, record, include), included: include.flatMap((name) => { const aliases = { parent: "parentId", parents: "parentId", task: "taskId", tasks: "taskIds", reviewer: "reviewerIds", reviewers: "reviewerIds", assignee: "assigneeId", project: "projectId", sequence: "sequenceId", shot: "shotId", asset: "assetId", version: "versionId", note: "noteId", playlist: "playlistId" }; const value = record[aliases[name] || `${name}Ids`] ?? record[`${name}Id`]; const ids = Array.isArray(value) ? value : value == null ? [] : [value]; const includedCollection = collectionFor(name) || name; return (apiState[includedCollection] || []).filter((candidate) => ids.includes(candidate.id)).map((candidate) => jsonApiRecord(includedCollection, candidate)); }) } : { data: record }); return true; }
    const query = (url.searchParams.get("q") || "").trim().toLowerCase(); const status = url.searchParams.get("status"); const owner = url.searchParams.get("owner"); const project = url.searchParams.get("project"); const limit = Math.min(500, Math.max(1, Number(url.searchParams.get("limit") || 100))); const offset = Math.max(0, Number(url.searchParams.get("offset") || 0));
    const filtered = records.filter((record) => !record.retired && (!query || recordText(record).includes(query)) && (!status || record.status === status) && (!owner || record.ownerId === owner || record.assigneeId === owner || record.assigneeIds?.includes(owner)) && (!project || record.projectId === project));
    const page = filtered.slice(offset, offset + limit); json(response, 200, wantsJsonApi(request, url) ? { jsonapi: { version: "1.0" }, data: page.map((record) => jsonApiRecord(collection, record, (url.searchParams.get("include") || "").split(","))), meta: { total: filtered.length, limit, offset, collection } } : { data: page, meta: { total: filtered.length, limit, offset, collection } }); return true;
  }
  if (request.method === "POST" && !id) { const body = await readBody(request); const record = { ...body, id: body.id || uid(resource.slice(0, 4)), createdAt: body.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() }; records.unshift(record); addEvent(`${collection}.created`, collection, record.id, body, actorId); await dispatchWebhooks(`${collection}.created`, record); await saveState(); json(response, 201, { data: record }); return true; }
  if ((request.method === "PATCH" || request.method === "DELETE") && id) { const record = records.find((item) => item.id === id); if (!record) { json(response, 404, { error: "Record not found" }); return true; } if (request.method === "PATCH") Object.assign(record, await readBody(request), { updatedAt: new Date().toISOString() }); else record.retired = true; addEvent(`${collection}.${request.method === "PATCH" ? "updated" : "retired"}`, collection, id, record, actorId); await dispatchWebhooks(`${collection}.${request.method === "PATCH" ? "updated" : "retired"}`, record); await saveState(); json(response, 200, { data: record }); return true; }
  json(response, 405, { error: "Method not allowed" }); return true;
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", `http://${request.headers.host || "127.0.0.1"}`);
    if (url.pathname.startsWith("/api/")) { await handleApi(request, response, url); return; }
    let filePath = safePath(request.url || "/"); if (!filePath) { response.writeHead(403); response.end("Forbidden"); return; }
    try { await stat(filePath); } catch { filePath = join(root, "index.html"); }
    const content = await readFile(filePath); response.writeHead(200, { "content-type": mime[extname(filePath)] || "application/octet-stream", "cache-control": "no-cache" }); response.end(content);
  } catch (error) { json(response, 400, { error: error.message }); }
});

await loadState();
server.listen(port, host, () => console.log(`${BRAND.name} running at http://${host}:${port}`));
process.on("SIGINT", () => server.close(() => process.exit(0)));
process.on("SIGTERM", () => server.close(() => process.exit(0)));
