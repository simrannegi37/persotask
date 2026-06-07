/**
 * Left rail: wordmark, section filters, overdue alert, the tally, and the
 * editor chip. Filters map to the same All / Active / Completed states,
 * dressed in the publishing metaphor.
 */
const SECTIONS = [
  { key: "all", name: "The Ledger" },
  { key: "active", name: "In Progress" },
  { key: "completed", name: "The Logbook" },
];

export default function LeftRail({ filter, onFilter, counts }) {
  const { all, active, done, overdue } = counts;
  const countFor = { all, active, completed: done };

  return (
    <aside className="rail">
      <div className="wordmark-wrap">
        <div className="wordmark">
          <span className="star">✦</span>Daybook
        </div>
        <small>The Daily Edition</small>
      </div>

      <nav>
        <div className="mono nav-label">Sections</div>
        <div className="nav">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              className={`nav-item ${filter === s.key ? "active" : ""}`}
              onClick={() => onFilter(s.key)}
            >
              <span className="n-name">{s.name}</span>
              <span className="n-count">{countFor[s.key]}</span>
            </button>
          ))}
        </div>
      </nav>

      {overdue > 0 && (
        <div className="alert">
          <div className="mono">⚠ Press Stopped</div>
          <p>
            {overdue === 1
              ? "One entry has missed its deadline."
              : `${overdue} entries have missed their deadlines.`}
          </p>
        </div>
      )}

      <div>
        <div className="mono nav-label">The Tally</div>
        <div className="tally">
          <div className="tally-row accent">
            <span className="mono">Active</span>
            <span className="t-num">{active}</span>
          </div>
          <div className="tally-row">
            <span className="mono">Filed</span>
            <span className="t-num">{done}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
