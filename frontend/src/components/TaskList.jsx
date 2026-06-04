import TaskItem from "./TaskItem.jsx";

/**
 * Renders the list of tasks, or a friendly empty state when there are none
 * to show (either no tasks at all, or none match the current filter/search).
 */
export default function TaskList({ tasks, onToggle, onUpdate, onDelete, emptyMessage }) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
