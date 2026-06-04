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
}

/** Write the current in-memory list back to disk. */
async function persist() {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
  await writeFile(DATA_FILE, JSON.stringify(tasks, null, 2), "utf-8");
}

/** Return all tasks, newest first (sorted by creation date). */
export function getTasks() {
  return [...tasks].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

/** Find a single task by id (or undefined). */
export function getTask(id) {
  return tasks.find((t) => t.id === id);
}

/** Create and store a new task. */
export async function addTask({ title, description, dueDate }) {
  const now = new Date().toISOString();
  const task = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description?.trim() || "",
    dueDate: dueDate || null,
    completed: false,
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
