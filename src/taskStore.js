const MS_PER_DAY = 86_400_000;

export function todayIso(now = new Date()) {
  const local = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return local.toISOString().slice(0, 10);
}

export function createTask(input, now = new Date()) {
  const title = String(input.title || "").trim();
  if (!title) {
    throw new Error("Task title is required.");
  }

  return {
    id: input.id || crypto.randomUUID(),
    title,
    notes: String(input.notes || "").trim(),
    due: input.due || "",
    priority: ["high", "normal", "low"].includes(input.priority) ? input.priority : "normal",
    completed: Boolean(input.completed),
    createdAt: input.createdAt || now.toISOString(),
    completedAt: input.completedAt || ""
  };
}

export function sortTasks(tasks, today = todayIso()) {
  const rank = { high: 0, normal: 1, low: 2 };
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.due && b.due && a.due !== b.due) return a.due.localeCompare(b.due);
    if (a.due && !b.due) return a.due < today ? -1 : -1;
    if (!a.due && b.due) return 1;
    if (rank[a.priority] !== rank[b.priority]) return rank[a.priority] - rank[b.priority];
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function matchesFilter(task, filter, today = todayIso()) {
  if (filter === "done") return task.completed;
  if (filter === "today") return !task.completed && task.due === today;
  if (filter === "upcoming") return !task.completed && task.due > today;
  if (filter === "overdue") return !task.completed && task.due && task.due < today;
  return true;
}

export function searchTasks(tasks, query) {
  const normalized = String(query || "").trim().toLowerCase();
  if (!normalized) return tasks;
  return tasks.filter((task) => {
    return `${task.title} ${task.notes}`.toLowerCase().includes(normalized);
  });
}

export function getStats(tasks, today = todayIso()) {
  return tasks.reduce(
    (stats, task) => {
      if (task.completed) {
        stats.done += 1;
      } else {
        stats.open += 1;
        if (task.due === today) stats.today += 1;
        if (task.due && task.due < today) stats.overdue += 1;
      }
      return stats;
    },
    { open: 0, today: 0, overdue: 0, done: 0 }
  );
}

export function normalizeImport(rawTasks) {
  if (!Array.isArray(rawTasks)) {
    throw new Error("Import file must contain an array of tasks.");
  }

  return rawTasks.map((task) => createTask(task));
}
