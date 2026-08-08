import { hostname } from "node:os";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, basename, dirname, extname } from "node:path";
import { sanitizeToolkitConfig } from "../src/features.js";

const baseUrl = (process.env.SHOTGRAPH_API_URL || "http://127.0.0.1:4173").replace(/\/$/, "");
const user = process.env.SHOTGRAPH_USER || `${hostname()}@shotgraph-test`;
const toolkitPath = process.env.SHOTGRAPH_TOOLKIT_CONFIG || "";
const mediaRoot = process.env.SHOTGRAPH_MEDIA_ROOT || "";
const projectCode = process.env.SHOTGRAPH_PROJECT_CODE || "MERIDIAN_TEST";
const existingShotCode = process.env.SHOTGRAPH_EXISTING_SHOT_CODE || "";

async function api(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { "content-type": "application/json", "x-shotgraph-user": user, ...(options.headers || {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`${options.method || "GET"} ${path} ${response.status}: ${body.error || "request failed"}`);
  return body;
}

async function walk(root, depth = 0, result = []) {
  if (!root || depth > 3 || result.length >= 12) return result;
  const entries = await readdir(root, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) await walk(path, depth + 1, result);
    else if (/\.(mov|mp4|mxf|exr|png|jpg)$/i.test(extname(entry.name))) result.push(path);
    if (result.length >= 12) break;
  }
  return result;
}

const health = await api("/api/v1.1/health");
let registration;
if (toolkitPath) {
  const raw = JSON.parse(await readFile(toolkitPath, "utf8"));
  registration = raw.mode === "sync-toolkit" ? { ...raw, sourcePath: basename(toolkitPath) } : sanitizeToolkitConfig(raw, basename(toolkitPath));
} else {
  registration = sanitizeToolkitConfig({ project: { show_name: "MERIDIAN", project_dir: mediaRoot || "remote-shot-fixtures" }, outputs: { fps: 59.94 } }, "meridian.json");
}
const registered = await api("/api/v1.1/pipeline-configs/register", { method: "POST", body: JSON.stringify({ registration }) });

const mediaFiles = await walk(mediaRoot);
const shotGroups = new Map();
for (const mediaPath of mediaFiles) {
  const folder = dirname(mediaPath);
  if (!shotGroups.has(folder)) shotGroups.set(folder, []);
  shotGroups.get(folder).push(mediaPath);
}
if (!shotGroups.size) shotGroups.set("remote-shot-fixtures", ["MERIDIAN_012_proxy.mov", "MERIDIAN_016_proxy.mov"]);
const createdShots = [];
const createdVersions = [];
if (existingShotCode) {
  const existing = await api(`/api/v1.1/shots?q=${encodeURIComponent(existingShotCode)}&limit=20`);
  createdShots.push(...(existing.data || []).filter((shot) => shot.code === existingShotCode));
}
for (const [folder, files] of existingShotCode ? [] : [...shotGroups.entries()].slice(0, 4)) {
  const folderName = basename(folder);
  const match = `${folderName} ${basename(files[0])}`.match(/MERIDIAN[_-](\d{3})/i);
  const code = match ? `MERIDIAN_${match[1]}` : `MERIDIAN_${String(createdShots.length + 1).padStart(3, "0")}`;
  const shot = await api("/api/v1.1/shots", { method: "POST", body: JSON.stringify({ code, name: `${code} real media`, projectCode, sourceMediaPath: folder, sourceMediaSize: files.length, sourceMachine: hostname(), status: "ready", tags: ["real-shot-smoke", "meridian"] }) });
  createdShots.push(shot.data);
  for (const mediaPath of files.slice(0, 4)) {
    const fileStats = await stat(mediaPath).catch(() => null);
    const version = await api("/api/v1.1/versions", { method: "POST", body: JSON.stringify({ name: `${code} · ${basename(mediaPath)}`, code: `${code}_v${String(createdVersions.length + 1).padStart(3, "0")}`, parentType: "Shot", parentId: shot.data.id, status: "wip", fileName: basename(mediaPath), fileSize: fileStats?.size || 0, mediaSource: "remote-file", sourceMachine: hostname(), sourceMediaPath: mediaPath, frameCount: 120, frameRate: registration.outputs?.fps || 24 }) });
    createdVersions.push(version.data);
  }
}

const concurrent = await Promise.all(createdShots.slice(0, 2).map((shot, index) => api("/api/v1.1/notes", {
  method: "POST",
  headers: { "x-shotgraph-user": `${user}-reviewer-${index + 1}` },
  body: JSON.stringify({ subject: `Cross-machine review ${index + 1}`, body: `Reviewed ${shot.code} from ${hostname()}`, entityType: "Shot", entityId: shot.id, shotId: shot.id, clientNote: false }),
})));
const queried = await api("/api/v1.1/shots?q=MERIDIAN&limit=50");
const events = await api("/api/v1.1/events?limit=500");
const actors = [...new Set((events.data || []).map((event) => event.actorId).filter(Boolean))];

console.log(JSON.stringify({
  machine: hostname(),
  user,
  health: { ok: health.ok, api: health.api },
  toolkit: { name: registered.data?.name, code: registered.data?.code, credentialState: registered.data?.credentialState, credentialsImported: registered.security?.credentialsImported === true },
  realShots: createdShots.map((shot) => ({ id: shot.id, code: shot.code, sourceMachine: shot.sourceMachine, sourceMediaSize: shot.sourceMediaSize })),
  realVersions: createdVersions.map((version) => ({ id: version.id, code: version.code, parentId: version.parentId, fileName: version.fileName, fileSize: version.fileSize })),
  concurrentNotes: concurrent.length,
  meridianShotCount: queried.meta?.total || 0,
  actors,
}, null, 2));
