import test from "node:test";
import assert from "node:assert/strict";
import { createTask, getStats, matchesFilter, normalizeImport, searchTasks, sortTasks, todayIso } from "../src/taskStore.js";

const now = new Date("2026-06-15T12:00:00");

test("todayIso returns the local date", () => {
  assert.equal(todayIso(now), "2026-06-15");
});

test("createTask trims input and validates title", () => {
  const task = createTask({ title: "  Pay card  ", priority: "urgent" }, now);
  assert.equal(task.title, "Pay card");
  assert.equal(task.priority, "normal");
  assert.throws(() => createTask({ title: " " }, now), /required/);
});

test("filters identify today, upcoming, overdue, and done", () => {
  const today = "2026-06-15";
  assert.equal(matchesFilter({ due: today, completed: false }, "today", today), true);
  assert.equal(matchesFilter({ due: "2026-06-16", completed: false }, "upcoming", today), true);
  assert.equal(matchesFilter({ due: "2026-06-14", completed: false }, "overdue", today), true);
  assert.equal(matchesFilter({ due: today, completed: true }, "done", today), true);
});

test("stats count open, today, overdue, and done tasks", () => {
  const stats = getStats(
    [
      { due: "2026-06-15", completed: false },
      { due: "2026-06-14", completed: false },
      { due: "", completed: false },
      { due: "2026-06-15", completed: true }
    ],
    "2026-06-15"
  );
  assert.deepEqual(stats, { open: 3, today: 1, overdue: 1, done: 1 });
});

test("search checks title and notes", () => {
  const tasks = [
    { title: "Buy milk", notes: "" },
    { title: "Email Sam", notes: "Budget review" }
  ];
  assert.equal(searchTasks(tasks, "budget").length, 1);
});

test("sort keeps active urgent due tasks before unscheduled work", () => {
  const tasks = [
    { title: "Later", due: "", priority: "normal", completed: false, createdAt: "2026-06-15T10:00:00" },
    { title: "Urgent", due: "2026-06-15", priority: "high", completed: false, createdAt: "2026-06-15T09:00:00" },
    { title: "Done", due: "2026-06-15", priority: "high", completed: true, createdAt: "2026-06-15T08:00:00" }
  ];
  assert.deepEqual(sortTasks(tasks, "2026-06-15").map((task) => task.title), ["Urgent", "Later", "Done"]);
});

test("normalizeImport rejects non-arrays", () => {
  assert.throws(() => normalizeImport({ title: "Nope" }), /array/);
});
