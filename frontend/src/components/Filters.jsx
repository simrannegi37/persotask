/**
 * Three buttons to filter the list by status: All, Active, Completed.
 * The currently selected filter is highlighted.
 */
const OPTIONS = ["All", "Active", "Completed"];

export default function Filters({ current, onChange }) {
  return (
    <div className="filters" role="group" aria-label="Filter tasks by status">
      {OPTIONS.map((option) => (
        <button
          key={option}
          className={`filter-btn ${current === option ? "is-active" : ""}`}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
