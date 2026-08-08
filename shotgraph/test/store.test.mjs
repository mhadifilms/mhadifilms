import test from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../src/store.js";

test("store creates records and keeps version context linked", () => {
  const store = createStore();
  const shot = store.getState().shots[0];
  const initialVersionCount = store.getState().versions.length;

  store.createRecord("shot", { code: "999_010", name: "Test shot", status: "ready", sequenceId: shot.sequenceId });
  assert.equal(store.getState().shots.length, 13);
  assert.equal(store.getState().shots[0].code, "999_010");

  store.addVersion({ name: "Test shot / v001", parentType: "Shot", parentId: shot.id, status: "pending" });
  const state = store.getState();
  assert.equal(state.versions.length, initialVersionCount + 1);
  assert.equal(state.shots.find((item) => item.id === shot.id).versionIds[0], state.versions[0].id);
  assert.equal(state.shots.find((item) => item.id === shot.id).status, "review");
});

test("project settings update the project record without losing workspace settings", () => {
  const store = createStore();
  const projectId = store.getState().activeProjectId;
  const taskId = store.getState().tasks[0].id;

  store.updateProject(projectId, { name: "Renamed workspace", code: "RENAMED" });
  store.updateSettings({ weekStartsOn: "Sunday" });
  store.addTimeLog(taskId, 1.5, "Backfill", "2026-08-01");

  const state = store.getState();
  assert.equal(state.projects.find((project) => project.id === projectId).name, "Renamed workspace");
  assert.equal(state.projects.find((project) => project.id === projectId).code, "RENAMED");
  assert.equal(state.settings.weekStartsOn, "Sunday");
  assert.equal(state.timeLogs[0].date, "2026-08-01");
});

test("admin collections and webhooks persist through store commits", () => {
  const store = createStore();

  store.createRecord("schemaFields", { code: "sg_test_field", name: "Test field", type: "Text", usedBy: "Shot", origin: "Custom" });
  store.createRecord("roles", { name: "Test role", description: "Test access", users: 0, color: "#73d6df" });
  store.updateSettings({ webhooks: [{ id: "webhook_test", event: "task.updated", endpoint: "https://example.test/hook", status: "healthy", lastDelivery: "Never" }] });

  const state = store.getState();
  assert.equal(state.schemaFields[0].code, "sg_test_field");
  assert.equal(state.roles[0].name, "Test role");
  assert.equal(state.settings.webhooks[0].endpoint, "https://example.test/hook");
});

test("review, editorial, and scheduling workflows create durable graph state", () => {
  const store = createStore();
  const state = store.getState();
  const versionId = state.versions[0].id;
  const playlistId = state.playlists[0].id;
  store.addAnnotation(versionId, { frame: 12, kind: "text", text: "Lift the highlight", color: "#ff8d73" });
  const share = store.sharePlaylist(playlistId, { passwordRequired: false, expiresAt: null });
  store.setClientReviewDecision(playlistId, versionId, "changes", "Please address the highlight.");
  const schedule = store.generateScheduleScenario({ name: "Test scenario", startDate: "2026-08-07" });
  store.writeBackSchedule(schedule.scenario.id);
  const next = store.getState();
  assert.equal(next.versions.find((version) => version.id === versionId).annotations.length, 1);
  assert.equal(next.clientShares[0].token, share.token);
  assert.equal(next.clientDecisions[0].decision, "changes");
  assert.equal(next.scheduleScenarios[0].status, "implemented");
  assert.ok(next.events.some((event) => event.eventType === "ScheduleScenario.implemented"));
});

test("task dependency cycles are rejected and task templates produce dependency chains", () => {
  const store = createStore();
  const [first, second] = store.getState().tasks.slice(0, 2);
  store.addDependency(second.id, first.id);
  store.addDependency(first.id, second.id);
  assert.ok(!store.getState().tasks.find((task) => task.id === first.id).dependencyIds.includes(second.id));
  const template = store.getState().taskTemplates[0];
  store.applyTaskTemplate(template.id, "Shot", store.getState().shots[0].id, { assigneeId: "person_owen", startDate: "2026-08-07" });
  const created = store.getState().tasks.filter((task) => task.description === `Created from ${template.name}`);
  assert.equal(created.length, template.tasks.length);
  assert.ok(created.some((task) => task.dependencyIds.length > 0));
});

test("inline edits, page configuration, review sessions, and media state persist", () => {
  const store = createStore();
  const state = store.getState();
  const shot = state.shots[0];
  const page = state.pages[0];
  const version = state.versions[0];
  const session = state.reviewSessions[0];

  store.inlineEdit("shots", shot.id, "code", "010_010_RENAMED");
  store.setPageColumns(page.id, ["code", "status"], { pinned: ["code"], widths: { code: 220 } });
  store.savePageTab(page.id, { id: "tab_test", name: "Review queue", query: "review" });
  store.toggleFavorite("Version", version.id);
  store.markMediaViewed(state.mediaAssets.find((asset) => asset.versionId === version.id).id, true);
  store.joinReviewSession(session.id);

  const next = store.getState();
  assert.equal(next.shots.find((item) => item.id === shot.id).code, "010_010_RENAMED");
  assert.deepEqual(next.pages.find((item) => item.id === page.id).pinnedColumns, ["code"]);
  assert.ok(next.pages.find((item) => item.id === page.id).savedTabs.some((tab) => tab.name === "Review queue"));
  assert.ok(next.favorites.some((favorite) => favorite.entityId === version.id));
  assert.ok(next.reviewSessions.find((item) => item.id === session.id).participantIds.includes(next.currentUserId));
});

test("import plan application creates records only after a clean validation pass", () => {
  const store = createStore();
  const plan = store.createImportPlan("shots", [{ code: "IMPORT_020", name: "Imported shot", status: "ready" }]);
  assert.equal(plan.errors.length, 0);
  const before = store.getState().shots.length;
  store.applyImportPlan(plan);
  assert.equal(store.getState().shots.length, before + 1);
  assert.equal(store.getState().shots[0].code, "IMPORT_020");
});
