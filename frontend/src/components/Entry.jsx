import { useState } from "react";
import { isOverdue, formatDate } from "../utils.js";

/**
 * A single ledger entry. Three modes:
 *   view    — checkbox, title/note/due, edit + delete actions
 *   edit    — inline title/note/due fields (Save / Cancel / Enter / Esc)
 *   confirm — inline "Retire? · Keep / Delete" before deletion
 *
 * Drag-to-reorder is enabled only when `canDrag` is true (the unfiltered,
 * unsearched view); the dotted grip arms the native drag.
 */
export default function Entry({
  task,
  index,
  onToggle,
  onUpdate,
  onDelete,
  canDrag,
  beginDrag,
  endDrag,
  dropOn,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [dueDate, setDueDate] = useState(task.dueDate || "");
  const [error, setError] = useState("");

  const [draggable, setDraggable] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const overdue = isOverdue(task);

  async function handleSave() {
    if (!title.trim()) {
      setError("A title is required.");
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
    setTitle(task.title);
    setDescription(task.description);
    setDueDate(task.dueDate || "");
    setError("");
    setIsEditing(false);
  }

  // ----- EDIT MODE -----
  if (isEditing) {
    return (
      <li className="entry" style={{ animationDelay: "0ms", opacity: 1 }}>
        <span className="grip" />
        <div className="edit-fields">
          <input
            className="e-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); handleSave(); }
              if (e.key === "Escape") handleCancel();
            }}
            aria-label="Edit title"
            autoFocus
          />
          <textarea
            className="e-note"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") handleCancel(); }}
            placeholder="Margin note…"
            aria-label="Edit note"
          />
          <div className="edit-row">
            <label className="mono">Due</label>
            <input
              className="e-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Edit due date"
            />
            {error && <span className="edit-err">{error}</span>}
            <div className="edit-actions">
              <button className="cancel" type="button" onClick={handleCancel}>Cancel</button>
              <button className="save" type="button" onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      </li>
    );
  }

  // ----- VIEW / CONFIRM MODE -----
  const className = [
    "entry",
    task.completed ? "done" : "",
    overdue ? "overdue" : "",
    dragging ? "dragging" : "",
    dragOver ? "drag-over" : "",
  ].join(" ").trim();

  return (
    <li
      className={className}
      style={{ animationDelay: `${index * 45}ms` }}
      draggable={draggable}
      onDragStart={() => { setDragging(true); beginDrag(task.id); }}
      onDragEnd={() => { setDraggable(false); setDragging(false); setDragOver(false); endDrag(); }}
      onDragOver={(e) => { if (canDrag) { e.preventDefault(); setDragOver(true); } }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); dropOn(task.id); }}
    >
      <span
        className="grip"
        title="Drag to reorder"
        onMouseDown={() => { if (canDrag) setDraggable(true); }}
        onMouseUp={() => setDraggable(false)}
      />

      <button
        className="check"
        onClick={() => onToggle(task)}
        aria-label={task.completed ? "Mark active" : "File entry"}
      >
        <svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7.5" /></svg>
      </button>

      <div className="body">
        <div className="title">{task.title}</div>
        {task.description && <div className="note">{task.description}</div>}
        {task.dueDate && (
          <div className="meta">
            <span className="due">
              {task.completed ? "Filed · " : "Due "}{formatDate(task.dueDate)}
            </span>
            {overdue && <span className="tag-overdue">⚠ Overdue</span>}
          </div>
        )}
      </div>

      {confirming ? (
        <div className="confirm">
          <span className="q">Retire?</span>
          <button className="keep" type="button" onClick={() => setConfirming(false)}>Keep</button>
          <button className="del" type="button" onClick={() => onDelete(task.id)}>Delete</button>
        </div>
      ) : (
        <div className="actions">
          <button className="icon-btn" aria-label="Edit entry" onClick={() => setIsEditing(true)}>
            <svg viewBox="0 0 24 24">
              <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
              <path d="M14 6l3 3" />
            </svg>
          </button>
          <button className="icon-btn danger" aria-label="Delete entry" onClick={() => setConfirming(true)}>
            <svg viewBox="0 0 24 24">
              <path d="M4 7h16" />
              <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
            </svg>
          </button>
        </div>
      )}
    </li>
  );
}
