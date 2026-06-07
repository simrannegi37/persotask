import ProgressRing from "./ProgressRing.jsx";

/** Right aside: progress ring, the day's stats, and an italic colophon. */
export default function RightAside({ counts }) {
  const { all, active, done, overdue } = counts;
  const pct = all ? Math.round((done / all) * 100) : 0;

  return (
    <aside className="aside">
      <div className="ring-wrap">
        <div className="mono">Today's Progress</div>
        <ProgressRing pct={pct} />
      </div>

      <div>
        <div className="mono nav-label">By the Numbers</div>
        <div className="stat-grid">
          <div className="stat accent">
            <span className="mono">Active</span>
            <span className="s-num">{active}</span>
          </div>
          <div className="stat">
            <span className="mono">Filed</span>
            <span className="s-num">{done}</span>
          </div>
          <div className="stat">
            <span className="mono">Overdue</span>
            <span className="s-num">{overdue}</span>
          </div>
        </div>
      </div>

      <div className="colophon">
        <blockquote>
          “The day is a page; fill it before the ink dries.”
        </blockquote>
        <cite>Colophon · Set in Fraunces &amp; Space Mono</cite>
      </div>
    </aside>
  );
}
