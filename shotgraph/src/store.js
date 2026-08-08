import { BRAND } from "./config.js";
import { createSeedState } from "./seed.js";
import { deepClone, normalizeState, uid, isoDate } from "./domain.js";
import { buildCutRevision, buildImportPlan, buildResourcePlan, collectionForEntity, compareScheduleScenarios, dependencyViolations, entityForCollection, pushDependentDates, sanitizeToolkitConfig, solveSchedule, toOsf, validateRecord } from "./features.js";

const clone = deepClone;

function canUseStorage() {
  try {
    return typeof window !== "undefined" && Boolean(window.localStorage);
  } catch {
    return false;
  }
}

function load() {
  if (!canUseStorage()) return createSeedState();
  try {
    const stored = window.localStorage.getItem(BRAND.storageKey);
    return stored ? normalizeState(JSON.parse(stored)) : createSeedState();
  } catch {
    return createSeedState();
  }
}

function persist(state) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(BRAND.storageKey, JSON.stringify(state));
}

function collectionFor(state, entity) {
  const map = { shot: "shots", shots: "shots", asset: "assets", assets: "assets", task: "tasks", tasks: "tasks", version: "versions", versions: "versions", note: "notes", notes: "notes", playlist: "playlists", playlists: "playlists", publish: "publishes", publishes: "publishes", milestone: "milestones", milestones: "milestones", page: "pages", pages: "pages", person: "people", people: "people", field: "schemaFields", "custom-entity": "customEntities", customEntities: "customEntities", webhook: "webhooks", "pipeline-config": "pipelineConfigs", pipelineConfig: "pipelineConfigs", pipelineConfigs: "pipelineConfigs" };
  return map[entity] || map[String(entity || "").toLowerCase()] || collectionForEntity(entity);
}

function eventType(entity, action) {
  const value = String(entity || "record").replace(/^[a-z]/, (letter) => letter.toUpperCase());
  return `${value}.${action}`;
}

function addEvent(next, entity, action, record, payload = {}) {
  next.events ||= [];
  next.events.unshift({ id: uid("event"), eventType: eventType(entity, action), entityType: String(entity || "Record"), entityId: record?.id, actorId: next.currentUserId, createdAt: new Date().toISOString(), payload: { ...payload, record: record ? { id: record.id, code: record.code, name: record.name, status: record.status } : undefined } });
  next.events = next.events.slice(0, 500);
}

function getProjectBrand(state) {
  const project = state.projects?.find((item) => item.id === state.activeProjectId) || state.projects?.[0];
  return { name: project?.name || BRAND.name, color: project?.color || "#c9f36b" };
}

export function createStore() {
  let state = load();
  const listeners = new Set();

  const notify = (event) => listeners.forEach((listener) => listener(state, event));
  const commit = (event, updater) => {
    const next = clone(state);
    updater(next);
    state = normalizeState(next);
    persist(state);
    notify(event);
    return state;
  };

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setRoute(route) {
      notify({ type: "route", route });
    },
    updateRecord(entity, id, patch) {
      return commit({ type: "update", entity, id, patch }, (next) => {
        const collection = collectionFor(next, entity);
        const record = next[collection]?.find((item) => item.id === id);
        if (record) { Object.assign(record, patch, { updatedAt: new Date().toISOString() }); addEvent(next, entity, "updated", record, patch); }
        next.activities.unshift({ id: uid("activity"), type: "update", actorId: next.currentUserId, text: "updated", target: record?.name || record?.code || id, targetType: entity, createdAt: new Date().toISOString(), color: "#73d6df" });
      });
    },
    updateProject(id, patch) {
      return commit({ type: "project-update", id, patch }, (next) => {
      const project = next.projects.find((item) => item.id === id);
        if (project) { Object.assign(project, patch, { updatedAt: new Date().toISOString() }); addEvent(next, "Project", "updated", project, patch); }
      });
    },
    switchProject(id) {
      return commit({ type: "project-switch", id }, (next) => {
        if (next.projects.some((project) => project.id === id)) next.activeProjectId = id;
      });
    },
    createRecord(entity, payload) {
      return commit({ type: "create", entity }, (next) => {
        const collection = collectionFor(next, entity);
        const prefix = entity.slice(0, 3);
        const record = { id: uid(prefix), createdAt: new Date().toISOString(), ...payload };
        next[collection] ||= [];
        next[collection].unshift(record);
        addEvent(next, entity, "created", record, payload);
        next.activities.unshift({ id: uid("activity"), type: "create", actorId: next.currentUserId, text: "created", target: record.name || record.subject || record.code || record.id, targetType: entity, createdAt: new Date().toISOString(), color: "#c9f36b" });
      });
    },
    importRows(entity, rows = [], uniqueField = "code") {
      return commit({ type: "import-rows", entity, count: rows.length }, (next) => {
        const collection = collectionFor(next, entity);
        next[collection] ||= [];
        for (const row of rows) {
          const normalized = Object.fromEntries(Object.entries(row).map(([key, value]) => [String(key).trim().replaceAll(" ", "_").toLowerCase(), value]));
          const existing = uniqueField ? next[collection].find((record) => String(record[uniqueField] || "") === String(normalized[uniqueField] || "")) : null;
          if (existing && normalized[uniqueField]) Object.assign(existing, normalized, { updatedAt: new Date().toISOString() });
          else { const record = { id: uid(String(entity).slice(0, 4)), createdAt: new Date().toISOString(), ...normalized }; next[collection].unshift(record); addEvent(next, entity, "created", record, { imported: true }); }
        }
      });
    },
    bulkUpdate(entity, ids, patch) {
      return commit({ type: "bulk-update", entity, ids, patch }, (next) => {
        const collection = collectionFor(next, entity);
        next[collection]?.forEach((record) => {
          if (ids.includes(record.id)) { Object.assign(record, patch, { updatedAt: new Date().toISOString() }); addEvent(next, entity, "updated", record, { bulk: true, patch }); }
        });
      });
    },
    inlineEdit(entity, id, field, value) {
      return commit({ type: "inline-edit", entity, id, field, value }, (next) => {
        const collection = collectionFor(next, entity);
        const record = next[collection]?.find((item) => item.id === id);
        if (!record) return;
        const fieldConfig = next.schemaFields?.find((fieldDefinition) => fieldDefinition.code === field && String(fieldDefinition.usedBy || "").toLowerCase().includes(String(entity).toLowerCase()));
        const validation = fieldConfig ? validateRecord({ ...record, [field]: value }, [fieldConfig], next, next[collection] || []) : { valid: true, errors: [] };
        if (!validation.valid) throw new Error(validation.errors[0]?.message || "Field validation failed");
        Object.assign(record, { [field]: value, updatedAt: new Date().toISOString() });
        addEvent(next, entity, "updated", record, { inline: true, field, value });
      });
    },
    createImportPlan(entity, rows, options = {}) {
      const collectionName = collectionFor(state, entity);
      const collection = state[collectionName] || [];
      const entityName = entityForCollection(collectionName) || String(entity).replace(/^[a-z]/, (letter) => letter.toUpperCase());
      const fields = state.schemaFields?.filter((field) => String(field.usedBy || "").split(/,\s*/).some((value) => value === entityName || value === "All production entities")) || [];
      return buildImportPlan(rows, { ...options, entity: entityName, fields, collection, state, uniqueField: options.uniqueField || "code" });
    },
    applyImportPlan(plan, { includeWarnings = true } = {}) {
      return commit({ type: "import-plan", entity: plan.entity, count: plan.rows?.length || 0 }, (next) => {
        if (!plan || plan.errors?.length || (!includeWarnings && plan.warnings?.length)) return;
        const collection = collectionFor(next, plan.entity);
        next[collection] ||= [];
        for (const row of plan.rows || []) {
          const existing = row.id ? next[collection].find((record) => record.id === row.id) : null;
          if (existing) Object.assign(existing, row.record, { updatedAt: new Date().toISOString() });
          else { const record = { id: uid(String(plan.entity).slice(0, 4)), createdAt: new Date().toISOString(), ...row.record }; next[collection].unshift(record); addEvent(next, plan.entity, "created", record, { imported: true, row: row.row }); }
        }
      });
    },
    setPageView(pageId, patch = {}) {
      return commit({ type: "page-view", pageId, patch }, (next) => {
        const page = next.pages.find((item) => item.id === pageId);
        if (page) Object.assign(page, patch, { updatedAt: new Date().toISOString() });
      });
    },
    setPageColumns(pageId, columns = [], { pinned = [], widths = {} } = {}) {
      return this.setPageView(pageId, { columns, pinnedColumns: pinned.slice(0, 3), columnWidths: widths });
    },
    savePageTab(pageId, tab) {
      return commit({ type: "page-tab", pageId }, (next) => {
        const page = next.pages.find((item) => item.id === pageId);
        if (!page) return;
        page.savedTabs ||= [];
        const existing = page.savedTabs.find((item) => item.id === tab.id);
        if (existing) Object.assign(existing, tab); else page.savedTabs.push({ id: uid("tab"), ...tab });
      });
    },
    setPageFormatting(pageId, formatting = {}) {
      return this.setPageView(pageId, { formatting });
    },
    setPageFolder(pageId, folderId) {
      return this.setPageView(pageId, { folderId, folderIds: folderId ? [folderId] : [] });
    },
    createPageFolder(name, parentId = null) {
      return commit({ type: "page-folder" }, (next) => {
        next.settings.pageFolders ||= [];
        next.settings.pageFolders.unshift({ id: uid("folder"), name, parentId, createdAt: new Date().toISOString() });
      });
    },
    updateTaskSchedule(taskId, patch, { pushDependents = false } = {}) {
      return commit({ type: "task-schedule", taskId, patch, pushDependents }, (next) => {
        const task = next.tasks.find((item) => item.id === taskId);
        if (!task) return;
        Object.assign(task, patch, { updatedAt: new Date().toISOString() });
        if (pushDependents && patch.dueDate) {
          const result = pushDependentDates(next.tasks, taskId, patch.startDate || task.startDate, patch.dueDate);
          next.tasks = result.tasks;
          result.changed.forEach((id) => { const changed = next.tasks.find((item) => item.id === id); if (changed) addEvent(next, "Task", "updated", changed, { pushedBy: taskId }); });
        }
        addEvent(next, "Task", "updated", task, { schedule: true });
      });
    },
    getDependencyViolations() {
      return dependencyViolations(state.tasks || []);
    },
    getResourcePlan(options = {}) {
      return buildResourcePlan(state, options);
    },
    addMediaAsset(payload) {
      return commit({ type: "media-asset" }, (next) => {
        const record = { id: uid("media"), status: "ready", viewedByIds: [], favoriteByIds: [], createdAt: new Date().toISOString(), ...payload };
        next.mediaAssets.unshift(record);
        if (record.versionId) { const version = next.versions.find((item) => item.id === record.versionId); if (version) { version.mediaAssetId = record.id; version.mediaSource = record.source || version.mediaSource; } }
        addEvent(next, "MediaAsset", "created", record);
      });
    },
    markMediaViewed(mediaId, viewed = true) {
      return commit({ type: "media-viewed", mediaId, viewed }, (next) => {
        const media = next.mediaAssets.find((item) => item.id === mediaId);
        if (!media) return;
        media.viewedByIds ||= [];
        media.viewedByIds = viewed ? [...new Set([...media.viewedByIds, next.currentUserId])] : media.viewedByIds.filter((id) => id !== next.currentUserId);
        if (media.versionId) { const version = next.versions.find((item) => item.id === media.versionId); if (version) version.viewed = viewed; }
      });
    },
    toggleFavorite(entityType, entityId) {
      return commit({ type: "favorite", entityType, entityId }, (next) => {
        next.favorites ||= [];
        const index = next.favorites.findIndex((item) => item.userId === next.currentUserId && item.entityType === entityType && item.entityId === entityId);
        if (index >= 0) next.favorites.splice(index, 1); else next.favorites.unshift({ id: uid("favorite"), userId: next.currentUserId, entityType, entityId, createdAt: new Date().toISOString() });
      });
    },
    reorderPlaylist(playlistId, versionIds) {
      return commit({ type: "playlist-reorder", playlistId }, (next) => {
        const playlist = next.playlists.find((item) => item.id === playlistId);
        if (playlist) { playlist.versionIds = [...new Set(versionIds.filter((id) => next.versions.some((version) => version.id === id)))]; playlist.updatedAt = new Date().toISOString(); addEvent(next, "Playlist", "updated", playlist, { reorder: true }); }
      });
    },
    createReviewSession(payload = {}) {
      let session;
      const nextState = commit({ type: "review-session-create" }, (next) => {
        session = { id: uid("review"), status: "scheduled", mode: "collaboration", participantIds: [], currentFrame: 0, createdAt: new Date().toISOString(), ...payload };
        next.reviewSessions.unshift(session); addEvent(next, "ReviewSession", "created", session);
      });
      return { state: nextState, session };
    },
    joinReviewSession(sessionId, personId = state.currentUserId) {
      return commit({ type: "review-session-join", sessionId }, (next) => {
        const session = next.reviewSessions.find((item) => item.id === sessionId);
        if (!session) return;
        session.participantIds = [...new Set([...(session.participantIds || []), personId])];
        if (session.status === "scheduled") session.status = "live";
        addEvent(next, "ReviewSession", "updated", session, { participantId: personId });
      });
    },
    updateReviewSession(sessionId, patch) {
      return commit({ type: "review-session-update", sessionId }, (next) => {
        const session = next.reviewSessions.find((item) => item.id === sessionId);
        if (session) Object.assign(session, patch, { updatedAt: new Date().toISOString() });
      });
    },
    publishReviewNote(payload = {}) {
      return commit({ type: "review-note" }, (next) => {
        const note = { id: uid("review-note"), status: "published", authorId: next.currentUserId, createdAt: new Date().toISOString(), ...payload };
        next.reviewNotes.unshift(note);
        if (note.versionId) { const version = next.versions.find((item) => item.id === note.versionId); if (version) { version.reviewNoteIds ||= []; version.reviewNoteIds.push(note.id); } }
        addEvent(next, "ReviewNote", "created", note);
      });
    },
    createTaskSubmission(payload = {}) {
      return commit({ type: "task-submission" }, (next) => {
        const submission = { id: uid("submission"), status: "submitted", submittedById: next.currentUserId, createdAt: new Date().toISOString(), ...payload };
        next.taskSubmissions.unshift(submission);
        if (submission.taskId) { const task = next.tasks.find((item) => item.id === submission.taskId); if (task) { task.submissionIds ||= []; task.submissionIds.unshift(submission.id); task.status = "review"; } }
        addEvent(next, "TaskSubmission", "created", submission);
      });
    },
    linkAssetAcrossProject(assetId, projectId, relation = "library") {
      return commit({ type: "asset-link", assetId, projectId }, (next) => {
        next.assetLinks ||= [];
        if (!next.assetLinks.some((item) => item.assetId === assetId && item.projectId === projectId)) next.assetLinks.unshift({ id: uid("asset-link"), assetId, projectId, sourceProjectId: next.activeProjectId, relation, status: "linked", createdAt: new Date().toISOString() });
      });
    },
    registerFileLink(payload = {}) {
      return commit({ type: "file-link" }, (next) => {
        next.fileLinks ||= [];
        next.fileLinks.unshift({ id: uid("file"), status: "unverified", platformPaths: {}, createdAt: new Date().toISOString(), ...payload });
      });
    },
    loadPublishedFile(publishId, { latest = true } = {}) {
      const publish = state.publishes.find((item) => item.id === publishId);
      if (!publish) return null;
      const siblings = state.publishes.filter((item) => item.entityId === publish.entityId && item.name === publish.name).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      return latest ? siblings[0] || publish : siblings;
    },
    updateSchemaField(fieldId, patch) {
      return commit({ type: "schema-field", fieldId }, (next) => {
        const field = next.schemaFields.find((item) => item.id === fieldId);
        if (field) Object.assign(field, patch, { updatedAt: new Date().toISOString() });
      });
    },
    updateSitePreferences(patch) {
      return commit({ type: "site-preferences", patch }, (next) => { next.settings.sitePreferences = { ...(next.settings.sitePreferences || {}), ...patch }; });
    },
    updateRolePermissions(roleId, patch) {
      return commit({ type: "role-permissions", roleId }, (next) => {
        const role = next.roles.find((item) => item.id === roleId);
        if (role) { role.permissions = { ...(role.permissions || {}), ...(patch.permissions || {}) }; role.fieldPermissions = { ...(role.fieldPermissions || {}), ...(patch.fieldPermissions || {}) }; role.appPermissions = { ...(role.appPermissions || {}), ...(patch.appPermissions || {}) }; }
      });
    },
    retireRecord(entity, id) {
      return commit({ type: "retire", entity, id }, (next) => {
        const collection = collectionFor(next, entity);
        const record = next[collection]?.find((item) => item.id === id);
        if (record) { record.retired = true; record.updatedAt = new Date().toISOString(); addEvent(next, entity, "retired", record); }
      });
    },
    unretireRecord(entity, id) {
      return commit({ type: "unretire", entity, id }, (next) => {
        const collection = collectionFor(next, entity);
        const record = next[collection]?.find((item) => item.id === id);
        if (record) { record.retired = false; record.updatedAt = new Date().toISOString(); addEvent(next, entity, "revived", record); }
      });
    },
    duplicateRecord(entity, id, overrides = {}) {
      return commit({ type: "duplicate", entity, id }, (next) => {
        const collection = collectionFor(next, entity);
        const source = next[collection]?.find((item) => item.id === id);
        if (!source) return;
        const copy = { ...source, ...overrides, id: uid(String(entity).slice(0, 4)), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), retired: false };
        next[collection].unshift(copy); addEvent(next, entity, "created", copy, { duplicatedFrom: id });
      });
    },
    createProject(payload) {
      return commit({ type: "project-create" }, (next) => {
        const project = { id: uid("project"), status: "active", startDate: isoDate(), endDate: isoDate(), ...payload, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        next.projects.unshift(project); next.activeProjectId = project.id; addEvent(next, "Project", "created", project);
      });
    },
    duplicateProject(id, payload = {}) {
      return commit({ type: "project-duplicate", id }, (next) => {
        const source = next.projects.find((project) => project.id === id);
        if (!source) return;
        const project = { ...source, ...payload, id: uid("project"), name: payload.name || `${source.name} · Copy`, code: payload.code || `${source.code}_COPY`, status: "active", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), duplicatedFrom: id, recordsCopied: false };
        next.projects.unshift(project); next.activeProjectId = project.id; addEvent(next, "Project", "created", project, { duplicatedFrom: id, configurationOnly: true });
      });
    },
    registerToolkitConfig(config, sourcePath = "") {
      return commit({ type: "pipeline-config-register" }, (next) => {
        const registration = sanitizeToolkitConfig(config, sourcePath);
        const existing = next.pipelineConfigs.find((item) => item.code === registration.code || (registration.sourcePath && item.sourcePath === registration.sourcePath));
        if (existing) {
          Object.assign(existing, registration, { id: existing.id, updatedAt: new Date().toISOString() });
          addEvent(next, "PipelineConfiguration", "updated", existing, { source: "sync-toolkit", credentialsImported: false });
          return;
        }
        const record = { id: uid("pipeline"), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...registration };
        next.pipelineConfigs.unshift(record);
        addEvent(next, "PipelineConfiguration", "created", record, { source: "sync-toolkit", credentialsImported: false });
      });
    },
    archiveProject(id, archived = true) {
      return this.updateProject(id, { status: archived ? "archived" : "active", archived });
    },
    addNote(payload) {
      return commit({ type: "note", payload }, (next) => {
        const note = { id: uid("note"), status: "open", authorId: next.currentUserId, recipientIds: [], replies: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...payload };
        next.notes.unshift(note);
        addEvent(next, "Note", "created", note, payload);
        next.activities.unshift({ id: uid("activity"), type: "note", actorId: next.currentUserId, text: "left a note on", target: note.subject, targetType: "Note", createdAt: new Date().toISOString(), color: "#73d6df" });
      });
    },
    addReply(noteId, body) {
      return commit({ type: "reply", noteId }, (next) => {
        const note = next.notes.find((item) => item.id === noteId);
        if (!note) return;
        note.replies ||= [];
        note.replies.push({ id: uid("reply"), authorId: next.currentUserId, body, createdAt: new Date().toISOString() });
        note.updatedAt = new Date().toISOString();
        addEvent(next, "Note", "updated", note, { replyId: note.replies.at(-1)?.id });
      });
    },
    addTimeLog(taskId, hours, description = "Production time", date = isoDate()) {
      return commit({ type: "time-log", taskId, hours }, (next) => {
        const task = next.tasks.find((item) => item.id === taskId);
        if (!task) return;
        const n = Number(hours) || 0;
        task.loggedHours = Number(task.loggedHours || 0) + n;
        next.timeLogs.unshift({ id: uid("log"), taskId, personId: next.currentUserId, date: date || isoDate(), hours: n, description });
        addEvent(next, "TimeLog", "created", next.timeLogs[0], { taskId, hours: n });
        next.activities.unshift({ id: uid("activity"), type: "time", actorId: next.currentUserId, text: "logged time on", target: task.name, targetType: "Task", createdAt: new Date().toISOString(), color: "#f4c96b" });
      });
    },
    addVersion(payload) {
      return commit({ type: "version", payload }, (next) => {
        const version = { id: uid("version"), status: "pending", versionNumber: 1, viewed: false, submittedAt: new Date().toISOString(), createdById: next.currentUserId, reviewerIds: [], ...payload };
        const previous = next.versions.filter((item) => item.parentId === version.parentId);
        version.versionNumber = previous.length + 1;
        next.versions.unshift(version);
        const parentCollection = version.parentType === "Asset" ? next.assets : next.shots;
        const parent = parentCollection.find((item) => item.id === version.parentId);
        if (parent) {
          parent.versionIds ||= [];
          parent.versionIds.unshift(version.id);
          parent.status = "review";
        }
        addEvent(next, "Version", "created", version, payload);
        next.activities.unshift({ id: uid("activity"), type: "version", actorId: next.currentUserId, text: "submitted", target: version.name || version.code, targetType: "Version", createdAt: new Date().toISOString(), color: "#aa96ff" });
      });
    },
    addToPlaylist(playlistId, versionId) {
      return commit({ type: "playlist-add", playlistId, versionId }, (next) => {
        const playlist = next.playlists.find((item) => item.id === playlistId);
        if (playlist && !playlist.versionIds.includes(versionId)) {
          playlist.versionIds.push(versionId);
          playlist.updatedAt = new Date().toISOString();
        }
      });
    },
    removeFromPlaylist(playlistId, versionId) {
      return commit({ type: "playlist-remove", playlistId, versionId }, (next) => {
        const playlist = next.playlists.find((item) => item.id === playlistId);
        if (playlist) playlist.versionIds = playlist.versionIds.filter((id) => id !== versionId);
      });
    },
    addAnnotation(versionId, annotation) {
      return commit({ type: "annotation", versionId }, (next) => {
        const version = next.versions.find((item) => item.id === versionId);
        if (!version) return;
        version.annotations ||= [];
        const value = { id: uid("annotation"), versionId, authorId: next.currentUserId, frame: Number(annotation.frame || 0), kind: annotation.kind || "text", text: annotation.text || "", points: annotation.points || [], color: annotation.color || "#ff8d73", createdAt: new Date().toISOString() };
        version.annotations.push(value); addEvent(next, "Annotation", "created", value);
      });
    },
    attachToVersion(versionId, attachment) {
      return commit({ type: "attachment", versionId }, (next) => {
        const version = next.versions.find((item) => item.id === versionId);
        if (!version) return;
        const file = { id: uid("attachment"), versionId, uploadedById: next.currentUserId, createdAt: new Date().toISOString(), ...attachment };
        next.attachments.unshift(file); version.attachmentIds ||= []; version.attachmentIds.push(file.id); addEvent(next, "Attachment", "created", file);
      });
    },
    sharePlaylist(playlistId, settings = {}) {
      let token = "";
      const nextState = commit({ type: "playlist-share", playlistId }, (next) => {
        const playlist = next.playlists.find((item) => item.id === playlistId);
        if (!playlist) return;
        token = token || uid("share").replace("_", "-");
        const defaults = next.settings.clientReviewDefaults || {};
        const share = { token, playlistId, createdAt: new Date().toISOString(), createdById: next.currentUserId, active: true, passwordRequired: settings.passwordRequired ?? defaults.password, passwordHash: settings.passwordHash || "", comments: settings.comments ?? defaults.comments, sourceDownload: settings.sourceDownload ?? defaults.sourceDownload, expiresAt: settings.expiresAt !== undefined ? settings.expiresAt : new Date(Date.now() + Number(defaults.expiryDays || 14) * 86400000).toISOString(), branding: settings.branding || getProjectBrand(next), inviteeIds: settings.inviteeIds || [] };
        next.clientShares ||= []; next.clientShares = next.clientShares.filter((item) => item.playlistId !== playlistId || !item.active); next.clientShares.unshift(share);
        playlist.shared = true; playlist.clientVisible = true; playlist.shareToken = token; playlist.expiry = share.expiresAt ? share.expiresAt.slice(0, 10) : ""; playlist.updatedAt = new Date().toISOString(); addEvent(next, "Playlist", "shared", playlist, { token });
      });
      return { state: nextState, token };
    },
    setClientReviewDecision(playlistId, versionId, decision, note = "") {
      return commit({ type: "client-decision", playlistId, versionId, decision }, (next) => {
        next.clientDecisions ||= [];
        const decisionRecord = { id: uid("decision"), playlistId, versionId, decision, note, createdById: next.currentUserId, createdAt: new Date().toISOString() };
        next.clientDecisions.unshift(decisionRecord); addEvent(next, "ClientDecision", "created", decisionRecord);
        if (note) { const version = next.versions.find((item) => item.id === versionId); next.notes.unshift({ id: uid("note"), subject: `Client ${decision}`, body: note, status: "open", clientNote: true, authorId: next.currentUserId, recipientIds: [], replies: [], entityType: "Version", entityId: versionId, versionId, playlistId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }); }
      });
    },
    addDependency(taskId, dependencyId, type = "finish-to-start") {
      return commit({ type: "dependency", taskId, dependencyId }, (next) => {
        const task = next.tasks.find((item) => item.id === taskId);
        if (!task || task.id === dependencyId) return;
        const reaches = (fromId, targetId, visited = new Set()) => {
          if (fromId === targetId) return true;
          if (visited.has(fromId)) return false;
          visited.add(fromId);
          return (next.tasks.find((item) => item.id === fromId)?.dependencyIds || []).some((id) => reaches(id, targetId, visited));
        };
        if (reaches(dependencyId, taskId)) return;
        task.dependencyIds ||= []; if (!task.dependencyIds.includes(dependencyId)) task.dependencyIds.push(dependencyId); task.dependencyType = type;
        addEvent(next, "Task", "updated", task, { dependencyId, type });
      });
    },
    splitTask(taskId, segments = []) {
      return commit({ type: "task-split", taskId }, (next) => {
        const task = next.tasks.find((item) => item.id === taskId);
        if (task) {
          task.segments = segments.map((segment, index) => ({ id: segment.id || uid("segment"), index, startDate: segment.startDate, dueDate: segment.dueDate, duration: Math.max(1, Number(segment.duration || 1)) }));
          if (task.segments.length) { task.startDate = task.segments.map((segment) => segment.startDate).filter(Boolean).sort()[0] || task.startDate; task.dueDate = task.segments.map((segment) => segment.dueDate).filter(Boolean).sort().at(-1) || task.dueDate; task.duration = task.segments.reduce((sum, segment) => sum + segment.duration, 0); }
          addEvent(next, "Task", "split", task, { segments: task.segments.length });
        }
      });
    },
    applyTaskTemplate(templateId, parentType, parentId, values = {}) {
      return commit({ type: "task-template", templateId, parentId }, (next) => {
        const template = next.taskTemplates.find((item) => item.id === templateId);
        if (!template) return;
        const created = []; const shiftDate = (value, amount) => { const date = new Date(`${value}T12:00:00`); date.setDate(date.getDate() + amount); return isoDate(date); }; let cursorDate = values.startDate || isoDate();
        for (const [index, definition] of template.tasks.entries()) {
          const duration = Math.max(1, Number(definition.duration || 1)); const dependencyIds = (definition.dependencyIndexes || []).map((dependencyIndex) => created[dependencyIndex]?.id).filter(Boolean); const predecessor = dependencyIds.map((id) => created.find((item) => item.id === id)?.dueDate).filter(Boolean).sort().at(-1); const startDate = predecessor ? shiftDate(predecessor, 1) : cursorDate; const dueDate = values.dueDate || shiftDate(startDate, duration - 1);
          const task = { id: uid("task"), name: definition.name, code: `${String(parentId).slice(-8).toUpperCase()}-${String(definition.step).slice(0, 4).toUpperCase()}-${index + 1}`, parentType, parentId, step: definition.step, assigneeId: values.assigneeId || next.currentUserId, assigneeIds: values.assigneeId ? [values.assigneeId] : [next.currentUserId], status: "queued", startDate, dueDate, duration, bidHours: Number(definition.bidHours || 0), loggedHours: 0, dependencyIds, priority: "normal", description: `Created from ${template.name}`, createdAt: new Date().toISOString() };
          next.tasks.unshift(task); created.push(task);
          cursorDate = shiftDate(dueDate, 1);
        }
        addEvent(next, "TaskTemplate", "applied", template, { parentType, parentId, taskIds: created.map((task) => task.id) });
      });
    },
    importCut({ name, code, fps, edlText, baseLayerVersionId, parentId }) {
      return commit({ type: "cut-import" }, (next) => {
        const previous = next.cuts.find((cut) => cut.code === code) || next.cuts.find((cut) => cut.status === "active");
        const previousItems = next.cutItems.filter((item) => item.cutId === previous?.id);
        const result = buildCutRevision({ name, code, fps, edlText, previousItems, shots: next.shots, versions: next.versions, baseLayerVersionId, parentId });
        if (previous) { previous.status = "superseded"; previous.revisionHistory ||= []; previous.revisionHistory.push({ revision: previous.revision, itemIds: previousItems.map((item) => item.id), archivedAt: new Date().toISOString() }); }
        const revision = { ...result.cut, revision: (previous?.revision || 0) + 1, changeReport: result.changeReport };
        next.cuts.unshift(revision); next.cutItems = next.cutItems.filter((item) => item.cutId !== revision.id); next.cutItems.push(...result.items.map((item) => ({ ...item, cutId: revision.id })));
        for (const item of result.items) { const shot = next.shots.find((candidate) => candidate.id === item.shotId); if (shot) { shot.cutIn = item.recordInFrame; shot.cutOut = item.recordOutFrame; shot.cutStatus = "active"; shot.cutId = revision.id; } }
        addEvent(next, "Cut", "created", revision, { changeReport: result.changeReport });
      });
    },
    saveScheduleScenario(scenario) {
      return commit({ type: "schedule-scenario", scenario }, (next) => {
        next.scheduleScenarios ||= []; const existing = next.scheduleScenarios.find((item) => item.id === scenario.id); if (existing) Object.assign(existing, scenario); else next.scheduleScenarios.unshift({ ...scenario, id: scenario.id || uid("scenario") });
      });
    },
    generateScheduleScenario(options = {}) {
      let scenario;
      const nextState = commit({ type: "schedule-generate" }, (next) => {
        scenario = solveSchedule(next.tasks.filter((task) => !task.retired && task.status !== "done"), next.people, options);
        next.scheduleScenarios ||= []; next.scheduleScenarios.unshift(scenario);
      });
      return { state: nextState, scenario };
    },
    writeBackSchedule(scenarioId) {
      return commit({ type: "schedule-writeback", scenarioId }, (next) => {
        const scenario = next.scheduleScenarios.find((item) => item.id === scenarioId); if (!scenario) return;
        for (const planned of scenario.tasks || []) { const task = next.tasks.find((item) => item.id === planned.id); if (task) Object.assign(task, { startDate: planned.startDate, dueDate: planned.dueDate, duration: planned.duration, assigneeId: planned.assigneeId }); }
        scenario.status = "implemented"; scenario.implementedAt = new Date().toISOString(); addEvent(next, "ScheduleScenario", "implemented", scenario, { taskCount: scenario.tasks?.length || 0 });
      });
    },
    compareScheduleScenarios(leftId, rightId) {
      const left = state.scheduleScenarios?.find((scenario) => scenario.id === leftId) || {};
      const right = state.scheduleScenarios?.find((scenario) => scenario.id === rightId) || {};
      return compareScheduleScenarios(left, right);
    },
    toggleFollowing(entityType, entityId) {
      return commit({ type: "following", entityType, entityId }, (next) => {
        next.following ||= []; const index = next.following.findIndex((item) => item.userId === next.currentUserId && item.entityType === entityType && item.entityId === entityId); if (index >= 0) next.following.splice(index, 1); else next.following.push({ id: uid("follow"), userId: next.currentUserId, entityType, entityId, createdAt: new Date().toISOString() });
      });
    },
    markNotification(id, read = true) {
      return commit({ type: "notification", id, read }, (next) => {
        const item = next.notifications.find((notification) => notification.id === id);
        if (item) item.read = read;
      });
    },
    markAllNotificationsRead() {
      return commit({ type: "notifications-all-read" }, (next) => next.notifications.forEach((item) => { item.read = true; }));
    },
    saveFilter(filter) {
      return commit({ type: "save-filter", filter }, (next) => {
        next.settings.savedFilters ||= [];
        const existing = next.settings.savedFilters.find((item) => item.id === filter.id);
        if (existing) Object.assign(existing, filter);
        else next.settings.savedFilters.push({ id: uid("filter"), ...filter });
      });
    },
    updateSettings(patch) {
      return commit({ type: "settings", patch }, (next) => Object.assign(next.settings, patch));
    },
    importState(imported) {
      state = normalizeState(imported);
      persist(state);
      notify({ type: "import" });
      return state;
    },
    reset() {
      state = createSeedState();
      persist(state);
      notify({ type: "reset" });
      return state;
    },
  };
}
