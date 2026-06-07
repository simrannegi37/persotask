/**
 * REST routes for tasks, mounted under /api/tasks.
 *
 *   GET    /api/tasks       -> list all tasks (newest first)
 *   POST   /api/tasks       -> create a task
 *   PUT    /api/tasks/reorder -> persist a new drag-and-drop order
 *   PUT    /api/tasks/:id   -> update a task (title, description, dueDate, completed)
 *   DELETE /api/tasks/:id   -> delete a task
 */
import { Router } from "express";
import {
  getTasks,
  getTask,
  addTask,
  updateTask,
  deleteTask,
  reorderTasks,
} from "../store.js";

const router = Router();

// GET /api/tasks
router.get("/", (req, res) => {
  res.json(getTasks());
});

// PUT /api/tasks/reorder  -> persist a new drag-and-drop order
// (declared before "/:id" so "reorder" isn't mistaken for a task id)
router.put("/reorder", async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) {
    return res.status(400).json({ error: "An array of task ids is required." });
  }
  const ordered = await reorderTasks(ids);
  res.json(ordered);
});

// POST /api/tasks
router.post("/", async (req, res) => {
  const { title, description, dueDate } = req.body;

  // Title is the only required field.
  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Title is required." });
  }

  const task = await addTask({ title, description, dueDate });
  res.status(201).json(task);
});

// PUT /api/tasks/:id
router.put("/:id", async (req, res) => {
  const { id } = req.params;

  if (!getTask(id)) {
    return res.status(404).json({ error: "Task not found." });
  }

  // If the title is being changed, it must not be empty.
  if (req.body.title !== undefined && !req.body.title.trim()) {
    return res.status(400).json({ error: "Title cannot be empty." });
  }

  const updated = await updateTask(id, req.body);
  res.json(updated);
});

// DELETE /api/tasks/:id
router.delete("/:id", async (req, res) => {
  const removed = await deleteTask(req.params.id);
  if (!removed) {
    return res.status(404).json({ error: "Task not found." });
  }
  res.status(204).end();
});

export default router;
