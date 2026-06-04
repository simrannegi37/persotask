/** Small helpers for working with task due dates. */

// Is this task overdue? (due date is before today AND it isn't done yet)
export function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(task.dueDate) < today;
}

// Turn an ISO date string (YYYY-MM-DD) into something friendly to read.
export function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
