/**
 * Controlled search input for filtering tasks by title.
 */
export default function SearchBar({ value, onChange }) {
  return (
    <input
      type="search"
      className="search-bar"
      placeholder="Search tasks by title..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Search tasks by title"
    />
  );
}
