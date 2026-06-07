import { useState } from "react";

/**
 * The compose card: file a new entry. Title is required; an optional note and
 * due date hide behind a "+ Details" toggle (which the rotating "+" also opens).
 * Enter or "File entry" submits.
 */
export default function Compose({ onAdd }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  function toggleDetails() {
    setOpen((v) => !v);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError("An entry needs a title before it can be filed.");
      return;
    }
    try {
      await onAdd({ title, description, dueDate });
      setTitle("");
      setDescription("");
      setDueDate("");
      setError("");
      setOpen(false);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className={`compose ${open ? "open" : ""}`} onSubmit={handleSubmit} autoComplete="off">
      <div className="compose-main">
        <button type="button" className="plus" onClick={toggleDetails} aria-label="Toggle details">
          +
        </button>
        <input
          type="text"
          className="title-in"
          placeholder="What is to be entered today?"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
          aria-label="Entry title"
        />
        <button type="submit" className="file-btn">
          File entry
        </button>
      </div>

      <button type="button" className="details-toggle" onClick={toggleDetails}>
        {open ? "– Details" : "+ Details"}
      </button>

      {open && (
        <div className="details">
          <textarea
            placeholder="A note for the margin (optional)…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-label="Note"
          />
          <div className="due-field">
            <label className="mono" htmlFor="compose-due">
              Due by
            </label>
            <input
              id="compose-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Due date"
            />
          </div>
        </div>
      )}

      {error && <div className="err">{error}</div>}
    </form>
  );
}
