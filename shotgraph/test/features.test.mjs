import test from "node:test";
import assert from "node:assert/strict";
import { createSeedState } from "../src/seed.js";
import { analyzePage, buildImportPlan, buildResourcePlan, dependencyViolations, filterRecords, mediaSmartLists, parseCmx3600, parseCsvText, sanitizeToolkitConfig, solveSchedule } from "../src/features.js";

test("query fields support relative dates, numeric comparison, and exact matching", () => {
  const state = { currentUserId: "person_1" };
  const records = [{ code: "010_010", dueDate: "2026-08-06", bidHours: 12, ownerId: "person_1" }, { code: "010_020", dueDate: "2026-08-10", bidHours: 4, ownerId: "person_2" }];
  assert.equal(filterRecords(records, { conditions: [{ field: "dueDate", operator: "less_than", value: "$today" }] }, state).length, 1);
  assert.equal(filterRecords(records, { conditions: [{ field: "bidHours", operator: "greater_than", value: "10" }] }, state).length, 1);
  assert.equal(filterRecords(records, { query: "010_010", exact: true }, state).length, 1);
});

test("CSV and CMX3600 parsers preserve ordered production data", () => {
  assert.deepEqual(parseCsvText('code,name\n010_010,"Landing, wide"'), [{ code: "010_010", name: "Landing, wide" }]);
  const items = parseCmx3600("TITLE: TEST\n001  010_010  V  C  00:00:00:00 00:00:04:00 01:00:00:00 01:00:04:00\n* FROM CLIP NAME: 010_020");
  assert.equal(items.length, 1);
  assert.equal(items[0].clipName, "010_010");
  assert.equal(items[0].duration, 96);
});

test("Toolkit registration keeps project metadata but strips credentials", () => {
  const registration = sanitizeToolkitConfig({
    project: { show_name: "Meridian", google_sheet_id: "sheet-123", api_key: "must-not-escape" },
    outputs: { vfx_format: "png", fps: 24 },
    credentials: { private_key: "must-not-escape" },
  }, "/tmp/meridian.json");
  assert.equal(registration.code, "MERIDIAN");
  assert.equal(registration.credentialState, "external-secret-required");
  assert.equal(registration.sourcePath, "/tmp/meridian.json");
  assert.equal("credentials" in registration, false);
  assert.equal("api_key" in registration.project, false);
});

test("schedule solver honors dependency order even when priority would sort a child first", () => {
  const state = createSeedState();
  const tasks = [{ id: "child", name: "Child", status: "queued", priority: "high", assigneeId: "person_owen", duration: 2, dependencyIds: ["parent"], startDate: "2026-08-07", dueDate: "2026-08-08" }, { id: "parent", name: "Parent", status: "queued", priority: "normal", assigneeId: "person_owen", duration: 2, dependencyIds: [], startDate: "2026-08-07", dueDate: "2026-08-08" }];
  const scenario = solveSchedule(tasks, state.people, { startDate: "2026-08-07" });
  const parent = scenario.tasks.find((task) => task.id === "parent");
  const child = scenario.tasks.find((task) => task.id === "child");
  assert.ok(child.startDate > parent.dueDate);
});

test("import planning maps fields, resolves links, and validates before mutation", () => {
  const state = createSeedState();
  const fields = [
    { code: "code", name: "Code", type: "Text", required: true, unique: true },
    { code: "status", name: "Status", type: "Status", options: ["ready", "review"] },
    { code: "sequenceId", name: "Sequence", type: "Entity", usedBy: "Sequence" },
  ];
  const plan = buildImportPlan([{ Code: "IMPORT_010", Status: "review", Sequence: "SQ010" }], {
    entity: "Shot", fields, collection: state.shots, state, linkFields: [{ code: "sequenceId", collection: "sequences" }],
  });
  assert.equal(plan.summary.create, 1);
  assert.equal(plan.errors.length, 0);
  assert.deepEqual(plan.rows[0].record.sequenceId, ["seq_010"]);
  assert.equal(plan.mapping.code, "code");
});

test("dependency violations and resource planning expose actionable scheduling state", () => {
  const state = createSeedState();
  const tasks = [
    { id: "parent", code: "PARENT", status: "hold", dueDate: "2026-08-10", startDate: "2026-08-08" },
    { id: "child", code: "CHILD", status: "queued", startDate: "2026-08-09", dueDate: "2026-08-12", dependencyIds: ["parent"] },
  ];
  assert.equal(dependencyViolations(tasks).length, 2);
  const plan = buildResourcePlan({ ...state, tasks }, { startDate: "2026-08-08", days: 3 });
  assert.equal(plan.days.length, 3);
  assert.ok(plan.rows.some((row) => row.assignedTaskIds.includes("child") === false));
});

test("page analysis and media smart lists produce stable product surfaces", () => {
  const state = createSeedState();
  const analysis = analyzePage({ id: "page_test", type: "Canvas", widgets: ["grid", "graph", "web"], filters: { conditions: [{ field: "sg_latest_version.status" }] } }, state);
  assert.ok(analysis.score < 100);
  const lists = mediaSmartLists(state, "person_priya");
  assert.equal(lists.all.length, state.versions.length);
  assert.ok(lists.unviewed.length > 0);
  assert.ok(lists.myVersions.every((version) => version.createdById === "person_priya"));
});
