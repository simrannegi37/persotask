import { useState } from "react";

/**
 * Form for adding a new task.
 * Title is required; description and due date are optional.
 * Calls onAdd(taskData) and clears itself on success.
 */
export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) {
      setError("Please enter a title.");
      return;
    }

    try {
      await onAdd({ title, description, dueDate });
      // Reset the form after a successful add.
      setTitle("");
      setDescription("");
      setDueDate("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2>Add a task</h2>

      <input
        type="text"
        placeholder="What needs to be done? *"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Task title"
      />

      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        aria-label="Task description"
        rows={2}
      />

      <div className="task-form__row">
        <label>
          Due date (optional)
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-label="Due date"
          />
        </label>
        <button type="submit">Add task</button>
      </div>

      {error && <p className="form-error">{error}</p>}
    </form>
  );
}
