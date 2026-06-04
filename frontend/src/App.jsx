import { useState, useEffect, useMemo } from "react";
import * as api from "./api.js";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import Filters from "./components/Filters.jsx";
import SearchBar from "./components/SearchBar.jsx";
import TaskStats from "./components/TaskStats.jsx";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All"); // All | Active | Completed
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load tasks once when the app first renders.
  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setLoading(true);
    setError("");
    try {
      const data = await api.getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ----- Actions (each updates the server, then local state) -----

  async function handleAdd(taskData) {
    const created = await api.createTask(taskData);
    setTasks((prev) => [created, ...prev]); // newest first
  }

  async function handleToggle(task) {
    try {
      const updated = await api.updateTask(task.id, {
        completed: !task.completed,
      });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdate(id, updates) {
    const updated = await api.updateTask(id, updates);
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  async function handleDelete(id) {
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  // ----- Derived list: apply status filter + title search -----
  const visibleTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (filter === "Active") return !task.completed;
        if (filter === "Completed") return task.completed;
        return true; // "All"
      })
      .filter((task) =>
        task.title.toLowerCase().includes(search.trim().toLowerCase())
      );
  }, [tasks, filter, search]);

  // Pick the right empty-state message for the current situation.
  const emptyMessage =
    tasks.length === 0
      ? "No tasks yet. Add your first one above!"
      : "No tasks match your filter or search.";

  return (
    <div className="app">
      <header className="app__header">
        <h1>Personal Task Manager</h1>
        <TaskStats tasks={tasks} />
      </header>

      <TaskForm onAdd={handleAdd} />

      <section className="controls">
        <SearchBar value={search} onChange={setSearch} />
        <Filters current={filter} onChange={setFilter} />
      </section>

      {error && (
        <div className="banner banner--error">
          <span>{error}</span>
          <button className="btn-secondary" onClick={loadTasks}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading">Loading tasks…</div>
      ) : (
        <TaskList
          tasks={visibleTasks}
          onToggle={handleToggle}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          emptyMessage={emptyMessage}
        />
      )}
    </div>
  );
}
