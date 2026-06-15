import { createTask, getStats, matchesFilter, normalizeImport, searchTasks, sortTasks, todayIso } from "./taskStore.js";

const STORAGE_KEY = "personal-task-app:v1";
const state = {
  tasks: loadTasks(),
  filter: "all",
  search: ""
};

const form = document.querySelector("#taskForm");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const template = document.querySelector("#taskTemplate");
const searchInput = document.querySelector("#searchInput");
const importInput = document.querySelector("#importInput");

const date = new Date();
document.querySelector("#weekday").textContent = date.toLocaleDateString(undefined, { weekday: "long" });
document.querySelector("#dateLabel").textContent = date.toLocaleDateString(undefined, { month: "short", day: "numeric" });

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  state.tasks.push(
    createTask({
      title: data.get("title"),
      due: data.get("due"),
      priority: data.get("priority"),
      notes: data.get("notes")
    })
  );
  form.reset();
  document.querySelector("#taskTitle").focus();
  commit();
});

searchInput.addEventListener("input", () => {
  state.search = searchInput.value;
  render();
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach((item) => {
      item.classList.toggle("active", item === button);
      item.setAttribute("aria-selected", String(item === button));
    });
    render();
  });
});

document.querySelector("#clearDoneButton").addEventListener("click", () => {
  state.tasks = state.tasks.filter((task) => !task.completed);
  commit();
});

document.querySelector("#exportButton").addEventListener("click", () => {
  const file = new Blob([JSON.stringify(state.tasks, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = `personal-tasks-${todayIso()}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
});

importInput.addEventListener("change", async () => {
  const [file] = importInput.files;
  if (!file) return;
  try {
    const imported = normalizeImport(JSON.parse(await file.text()));
    const existingIds = new Set(state.tasks.map((task) => task.id));
    state.tasks = [...state.tasks, ...imported.filter((task) => !existingIds.has(task.id))];
    commit();
  } catch (error) {
    alert(error.message);
  } finally {
    importInput.value = "";
  }
});

function loadTasks() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return normalizeImport(raw);
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function commit() {
  saveTasks();
  render();
}

function render() {
  const today = todayIso();
  const filtered = sortTasks(searchTasks(state.tasks, state.search), today).filter((task) => matchesFilter(task, state.filter, today));
  const stats = getStats(state.tasks, today);

  document.querySelector("#openCount").textContent = stats.open;
  document.querySelector("#todayCount").textContent = stats.today;
  document.querySelector("#overdueCount").textContent = stats.overdue;
  document.querySelector("#doneCount").textContent = stats.done;

  taskList.replaceChildren(...filtered.map((task) => renderTask(task, today)));
  emptyState.hidden = filtered.length > 0;
}

function renderTask(task, today) {
  const node = template.content.firstElementChild.cloneNode(true);
  node.classList.toggle("completed", task.completed);
  node.classList.toggle("overdue", Boolean(task.due && task.due < today && !task.completed));

  const checkbox = node.querySelector(".task-check");
  checkbox.checked = task.completed;
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    task.completedAt = checkbox.checked ? new Date().toISOString() : "";
    commit();
  });

  node.querySelector("h2").textContent = task.title;
  node.querySelector(".task-notes").textContent = task.notes || "No notes";
  node.querySelector(".priority-pill").textContent = task.priority;
  node.querySelector(".priority-pill").dataset.priority = task.priority;
  node.querySelector(".due-label").textContent = task.due ? dueCopy(task.due, today) : "No due date";
  node.querySelector(".created-label").textContent = `Created ${new Date(task.createdAt).toLocaleDateString()}`;

  node.querySelector(".edit-task").addEventListener("click", () => {
    const nextTitle = prompt("Task title", task.title);
    if (nextTitle === null) return;
    const nextNotes = prompt("Notes", task.notes);
    task.title = nextTitle.trim() || task.title;
    task.notes = nextNotes === null ? task.notes : nextNotes.trim();
    commit();
  });

  node.querySelector(".delete-task").addEventListener("click", () => {
    state.tasks = state.tasks.filter((item) => item.id !== task.id);
    commit();
  });

  return node;
}

function dueCopy(due, today) {
  if (due === today) return "Due today";
  if (due < today) return `Overdue ${formatDate(due)}`;
  return `Due ${formatDate(due)}`;
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

render();
