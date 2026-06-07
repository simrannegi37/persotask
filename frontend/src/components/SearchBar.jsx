/** Live title search of the ledger, with a clear button. */
export default function SearchBar({ value, onChange }) {
  return (
    <div className="searchbar">
      <svg viewBox="0 0 24 24" fill="none">
        <circle cx="11" cy="11" r="7" strokeWidth="2" />
        <path d="M21 21l-4.3-4.3" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        type="text"
        placeholder="Search the ledger by title…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search entries by title"
      />
      <button
        className={`clear ${value ? "show" : ""}`}
        onClick={() => onChange("")}
        type="button"
      >
        Clear
      </button>
    </div>
  );
}
