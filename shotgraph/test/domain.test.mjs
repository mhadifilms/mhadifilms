import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateUtilization,
  computeKpis,
  recordsToCsv,
  taskProgress,
  visibleRecords,
} from "../src/domain.js";
import { createSeedState } from "../src/seed.js";

test("seed data forms a connected production graph", () => {
  const state = createSeedState();
  assert.ok(state.shots.length > 0);
  assert.ok(state.tasks.every((task) => state.shots.some((shot) => shot.id === task.parentId) || state.assets.some((asset) => asset.id === task.parentId)));
  assert.ok(state.versions.every((version) => state.shots.some((shot) => shot.id === version.parentId) || state.assets.some((asset) => asset.id === version.parentId)));
  assert.ok(state.notes.every((note) => note.authorId && note.createdAt));
});

test("task progress and KPI rollups are deterministic for the seed graph", () => {
  const state = createSeedState();
  assert.equal(taskProgress([{ status: "done" }, { status: "ip" }]), 50);
  const kpis = computeKpis(state);
  assert.equal(kpis.activeTasks, state.tasks.filter((task) => task.status !== "done" && task.status !== "hold").length);
  assert.equal(kpis.completedShots, state.shots.filter((shot) => shot.status === "approved").length);
  assert.ok(kpis.totalBid > 0);
});

test("record filtering supports query, status, and owner conditions", () => {
  const records = [{ name: "Comp pass", status: "review", assigneeId: "p1" }, { name: "Layout", status: "ip", assigneeId: "p2" }];
  assert.equal(visibleRecords(records, { query: "comp", status: "all", owner: "all" }).length, 1);
  assert.equal(visibleRecords(records, { query: "", status: "review", owner: "all" }).length, 1);
  assert.equal(visibleRecords(records, { query: "", status: "all", owner: "p2" }).length, 1);
});

test("resource utilization is derived from person capacity and assigned work", () => {
  const state = createSeedState();
  const rows = calculateUtilization(state);
  assert.equal(rows.length, state.people.length);
  assert.ok(rows.some((row) => row.workload > 0));
  assert.ok(rows.every((row) => row.capacity > 0));
});

test("CSV export quotes values that contain commas", () => {
  const csv = recordsToCsv([{ code: "010_010", name: "Landing, wide" }], [{ label: "Code", key: "code" }, { label: "Name", key: "name" }]);
  assert.equal(csv, 'Code,Name\n010_010,"Landing, wide"');
});
