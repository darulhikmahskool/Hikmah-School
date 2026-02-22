const STORAGE_KEY = "todo-app-items";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const leftCounter = document.getElementById("tasks-left");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll("[data-filter]");

let todos = sanitizeTodos(loadTodos());
let currentFilter = "all";

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  todos.unshift({
    id: createId(),
    text,
    completed: false,
  });

  input.value = "";
  saveAndRender();
});

list.addEventListener("change", (event) => {
  const target = event.target;
  if (!target.matches(".toggle")) return;

  const item = target.closest(".todo-item");
  if (!item) return;

  const id = item.dataset.id;
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: target.checked } : todo
  );

  saveAndRender();
});

list.addEventListener("click", (event) => {
  const target = event.target;
  if (!target.matches(".delete-btn")) return;

  const item = target.closest(".todo-item");
  if (!item) return;

  const id = item.dataset.id;
  todos = todos.filter((todo) => todo.id !== id);
  saveAndRender();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    render();
  });
});

clearCompletedBtn.addEventListener("click", () => {
  const hadCompleted = todos.some((todo) => todo.completed);
  if (!hadCompleted) return;

  todos = todos.filter((todo) => !todo.completed);
  saveAndRender();
});

function getVisibleTodos() {
  if (currentFilter === "active") return todos.filter((todo) => !todo.completed);
  if (currentFilter === "completed") return todos.filter((todo) => todo.completed);
  return todos;
}

function render() {
  const visibleTodos = getVisibleTodos();
  list.innerHTML = "";

  if (visibleTodos.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent =
      currentFilter === "all"
        ? "No tasks yet. Add one above."
        : `No ${currentFilter} tasks.`;
    list.append(emptyState);
  } else {
    visibleTodos.forEach((todo) => {
      const item = document.createElement("li");
      item.className = `todo-item ${todo.completed ? "completed" : ""}`.trim();
      item.dataset.id = todo.id;

      const left = document.createElement("div");
      left.className = "left";

      const checkbox = document.createElement("input");
      checkbox.className = "toggle";
      checkbox.type = "checkbox";
      checkbox.checked = todo.completed;
      checkbox.setAttribute("aria-label", `Mark ${todo.text} as complete`);

      const taskText = document.createElement("span");
      taskText.className = "task-text";
      taskText.textContent = todo.text;

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-btn";
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.setAttribute("aria-label", `Delete ${todo.text}`);

      left.append(checkbox, taskText);
      item.append(left, deleteButton);
      list.append(item);
    });
  }

  const remaining = todos.filter((todo) => !todo.completed).length;
  const completed = todos.length - remaining;
  leftCounter.textContent = `${remaining} task${remaining === 1 ? "" : "s"} left`;
  clearCompletedBtn.disabled = completed === 0;
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  render();
}

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function sanitizeTodos(data) {
  if (!Array.isArray(data)) return [];

  return data
    .map((todo) => ({
      id: String(todo?.id ?? createId()),
      text: String(todo?.text ?? "").trim(),
      completed: Boolean(todo?.completed),
    }))
    .filter((todo) => todo.text.length > 0);
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

render();
