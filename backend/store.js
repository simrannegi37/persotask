/**
 * Simple JSON-file storage for tasks.
 *
 * Tasks are kept in memory while the server runs, and the whole list is
 * written back to data/tasks.json after every change. This keeps the code
 * easy to follow while still surviving server restarts.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "tasks.json");

let tasks = [];

/** Load tasks from disk into memory once, at startup. */
export async function loadTasks() {
  if (!existsSync(DATA_FILE)) {
    tasks = [];
    return;
  }
  try {
    const raw = await readFile(DATA_FILE, "utf-8");
    tasks = JSON.parse(raw);
  } catch (err) {
    console.error("Could not read tasks file, starting empty:", err.message);
    tasks = [];
  }

  // Migration: older tasks predate the `order` field used for drag-to-reorder.
  // Seed it from creation date (newest first) so existing data keeps its order.
  if (tasks.some((t) => typeof t.order !== "number")) {
    [...tasks]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .forEach((t, i) => {
        t.order = i;
      });
    await persist();
  }
}

/** Write the current in-memory list back to disk. */
async function persist() {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
  await writeFile(DATA_FILE, JSON.stringify(tasks, null, 2), "utf-8");
}

/**
 * Return all tasks in display order.
 * Sorted by the explicit `order` field (set on create and by drag-to-reorder),
 * falling back to creation date (newest first) as a tie-breaker.
 */
export function getTasks() {
  return [...tasks].sort((a, b) => {
    const ao = a.order ?? 0;
    const bo = b.order ?? 0;
    if (ao !== bo) return ao - bo;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

/** Find a single task by id (or undefined). */
export function getTask(id) {
  return tasks.find((t) => t.id === id);
}

/** Create and store a new task. New tasks go to the top of the list. */
export async function addTask({ title, description, dueDate }) {
  const now = new Date().toISOString();
  // Smallest order = top of the list, so a new task sits one above the current min.
  const minOrder = tasks.reduce((m, t) => Math.min(m, t.order ?? 0), 0);
  const task = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description?.trim() || "",
    dueDate: dueDate || null,
    completed: false,
    order: minOrder - 1,
    createdAt: now,
    updatedAt: now,
  };
  tasks.push(task);
  await persist();
  return task;
}

/** Update an existing task with the given fields. Returns the updated task or null. */
export async function updateTask(id, updates) {
  const task = getTask(id);
  if (!task) return null;

  if (updates.title !== undefined) task.title = updates.title.trim();
  if (updates.description !== undefined)
    task.description = updates.description.trim();
  if (updates.dueDate !== undefined) task.dueDate = updates.dueDate || null;
  if (updates.completed !== undefined) task.completed = Boolean(updates.completed);

  task.updatedAt = new Date().toISOString();
  await persist();
  return task;
}

/** Delete a task by id. Returns true if something was removed. */
export async function deleteTask(id) {
  const before = tasks.length;
  tasks = tasks.filter((t) => t.id !== id);
  if (tasks.length === before) return false;
  await persist();
  return true;
}

/**
 * Reorder tasks to match the given list of ids (drag-to-reorder).
 * Each id's position in the array becomes its new `order`. Ids that aren't
 * provided keep their relative position after the listed ones.
 */
export async function reorderTasks(ids) {
  ids.forEach((id, index) => {
    const task = getTask(id);
    if (task) task.order = index;
  });
  await persist();
  return getTasks();
}
