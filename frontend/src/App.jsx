import { useState, useEffect, useMemo, useRef } from "react";
import * as api from "./api.js";
import { isOverdue } from "./utils.js";
import Masthead from "./components/Masthead.jsx";
import LeftRail from "./components/LeftRail.jsx";
import RightAside from "./components/RightAside.jsx";
import SearchBar from "./components/SearchBar.jsx";
import Compose from "./components/Compose.jsx";
import Ledger from "./components/Ledger.jsx";

const LEDGER_LABELS = { all: "The Ledger", active: "In Progress", completed: "The Logbook" };

export default function App() {
  const [tasks, setTasks] = useState([]); // kept in backend display order
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(false);

  // Drag-to-reorder: which entry is being dragged.
  const dragIdRef = useRef(null);
  // Deferred delete so the Undo toast can cancel it before it hits the server.
  const pendingDelete = useRef(null); // { task, index, timer }

  useEffect(() => {
    loadTasks();
    return () => commitPendingDelete(); // flush on unmount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadTasks() {
    setLoading(true);
    setError("");
    try {
      setTasks(await api.getTasks());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ----- Create / toggle / edit -----
  async function handleAdd(data) {
    const created = await api.createTask(data);
    setTasks((prev) => [created, ...prev]);
  }

  async function handleToggle(task) {
    try {
      const updated = await api.updateTask(task.id, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdate(id, updates) {
    const updated = await api.updateTask(id, updates);
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  // ----- Delete with Undo (deferred server delete) -----
  function commitPendingDelete() {
    const p = pendingDelete.current;
    if (!p) return;
    clearTimeout(p.timer);
    api.deleteTask(p.task.id).catch(() => {});
    pendingDelete.current = null;
  }

  function handleDelete(id) {
    commitPendingDelete(); // only one pending at a time

    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return;
    const task = tasks[index];

    setTasks((prev) => prev.filter((t) => t.id !== id));
    setToast(true);

    const timer = setTimeout(() => {
      api.deleteTask(id).catch(() => {});
      pendingDelete.current = null;
      setToast(false);
    }, 5000);

    pendingDelete.current = { task, index, timer };
  }

  function handleUndo() {
    const p = pendingDelete.current;
    if (!p) return;
    clearTimeout(p.timer);
    setTasks((prev) => {
      const next = prev.slice();
      next.splice(Math.min(p.index, next.length), 0, p.task);
      return next;
    });
    pendingDelete.current = null;
    setToast(false);
  }

  // ----- Drag-to-reorder -----
  const dnd = {
    beginDrag: (id) => { dragIdRef.current = id; },
    endDrag: () => { dragIdRef.current = null; },
    dropOn: (targetId) => {
      const sourceId = dragIdRef.current;
      if (!sourceId || sourceId === targetId) return;
      setTasks((prev) => {
        const from = prev.findIndex((t) => t.id === sourceId);
        const to = prev.findIndex((t) => t.id === targetId);
        if (from === -1 || to === -1) return prev;
        const next = prev.slice();
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        api.reorderTasks(next.map((t) => t.id)).catch((err) => setError(err.message));
        return next;
      });
    },
  };

  // ----- Derived -----
  const counts = useMemo(() => {
    const done = tasks.filter((t) => t.completed).length;
    return {
      all: tasks.length,
      done,
      active: tasks.length - done,
      overdue: tasks.filter(isOverdue).length,
    };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks
      .filter((t) =>
        filter === "active" ? !t.completed : filter === "completed" ? t.completed : true
      )
      .filter((t) => t.title.toLowerCase().includes(q));
  }, [tasks, filter, search]);

  const searching = !!search.trim();
  const canDrag = filter === "all" && !searching;

  return (
    <div className="edition">
      <LeftRail filter={filter} onFilter={setFilter} counts={counts} />

      <main className="sheet">
        <Masthead active={counts.active} done={counts.done} overdue={counts.overdue} />

        <SearchBar value={search} onChange={setSearch} />

        <Compose onAdd={handleAdd} />

        {error && (
          <div className="banner">
            <span>{error}</span>
            <button onClick={loadTasks}>Retry</button>
          </div>
        )}

        <div className="ledger-head">
          <div className="mono">{LEDGER_LABELS[filter]}</div>
          <div className="mono">
            {visibleTasks.length} {visibleTasks.length === 1 ? "Entry" : "Entries"}
          </div>
        </div>

        {loading ? (
          <div className="state-msg">Loading the day's edition…</div>
        ) : (
          <Ledger
            tasks={visibleTasks}
            filter={filter}
            searching={searching}
            canDrag={canDrag}
            dnd={dnd}
            onToggle={handleToggle}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}
      </main>

      <RightAside counts={counts} />

      <div className={`toast ${toast ? "show" : ""}`}>
        <span className="t-text">
          Entry <em>retired</em> from the ledger.
        </span>
        <button className="undo" onClick={handleUndo}>Undo</button>
      </div>
    </div>
  );
}
