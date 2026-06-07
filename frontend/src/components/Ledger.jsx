import Entry from "./Entry.jsx";

/** Editorial empty-state lines, chosen for the current view. */
function emptyLines(filter, searching) {
  if (searching) return ["No entries match your search of the ledger.", "Try another headline"];
  if (filter === "active") return ["Nothing pending. The desk is clear — feet up.", "All quiet at the desk"];
  if (filter === "completed") return ["The Logbook awaits its first filed entry.", "Nothing put to bed yet"];
  return ["The ledger is empty. Begin the day's edition above.", "A blank page awaits"];
}

/**
 * The ledger list. Renders entries (drag-enabled only in the unfiltered,
 * unsearched view) or an editorial empty state.
 */
export default function Ledger({ tasks, filter, searching, canDrag, dnd, onToggle, onUpdate, onDelete }) {
  if (tasks.length === 0) {
    const [line, sub] = emptyLines(filter, searching);
    return (
      <div className="empty">
        <div className="glyph">✦</div>
        <p>{line}</p>
        <div className="sub">{sub}</div>
      </div>
    );
  }

  return (
    <ul className={`ledger ${canDrag ? "" : "filtered"}`}>
      {tasks.map((task, i) => (
        <Entry
          key={task.id}
          task={task}
          index={i}
          canDrag={canDrag}
          beginDrag={dnd.beginDrag}
          endDrag={dnd.endDrag}
          dropOn={dnd.dropOn}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
