/**
 * Shows a count of active vs completed tasks.
 */
export default function TaskStats({ tasks }) {
  const completed = tasks.filter((t) => t.completed).length;
  const active = tasks.length - completed;

  return (
    <div className="task-stats">
      <span>
        <strong>{active}</strong> active
      </span>
      <span>
        <strong>{completed}</strong> completed
      </span>
    </div>
  );
}
