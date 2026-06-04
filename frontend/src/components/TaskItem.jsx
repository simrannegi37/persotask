import { useState } from "react";
import { isOverdue, formatDate } from "../utils.js";

/**
 * A single task row.
 *
 * Has two modes:
 *  - view mode: shows the task with toggle / edit / delete buttons
 *  - edit mode: shows inputs to change title, description, and due date
 */
export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [dueDate, setDueDate] = useState(task.dueDate || "");
  const [error, setError] = useState("");

  const overdue = isOverdue(task);

  async function handleSave() {
    if (!title.trim()) {
      setError("Title cannot be empty.");
      return;
    }
    try {
      await onUpdate(task.id, { title, description, dueDate });
      setIsEditing(false);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  function handleCancel() {
    // Restore the original values and leave edit mode.
    setTitle(task.title);
    setDescription(task.description);
    setDueDate(task.dueDate || "");
    setError("");
    setIsEditing(false);
  }

  function handleDelete() {
    // Confirmation prompt before deleting, as required.
    if (window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
      onDelete(task.id);
    }
  }

  // ----- Edit mode -----
  if (isEditing) {
    return (
      <li className="task-item task-item--editing">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Edit title"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-label="Edit description"
          rows={2}
          placeholder="Description"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Edit due date"
        />
        {error && <p className="form-error">{error}</p>}
        <div className="task-item__actions">
          <button onClick={handleSave}>Save</button>
          <button className="btn-secondary" onClick={handleCancel}>
            Cancel
          </button>
        </div>
      </li>
    );
  }

  // ----- View mode -----
  return (
    <li className={`task-item ${task.completed ? "task-item--done" : ""}`}>
      <input
        type="checkbox"
        className="task-item__check"
        checked={task.completed}
        onChange={() => onToggle(task)}
        aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
      />

      <div className="task-item__body">
        <p className="task-item__title">{task.title}</p>
        {task.description && (
          <p className="task-item__desc">{task.description}</p>
        )}
        {task.dueDate && (
          <p className={`task-item__due ${overdue ? "is-overdue" : ""}`}>
            Due {formatDate(task.dueDate)}
            {overdue && " · Overdue"}
          </p>
        )}
      </div>

      <div className="task-item__actions">
        <button className="btn-secondary" onClick={() => setIsEditing(true)}>
          Edit
        </button>
        <button className="btn-danger" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </li>
  );
}
