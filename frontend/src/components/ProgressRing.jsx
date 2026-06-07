/** A circular progress ring showing the percentage of entries "put to bed". */
export default function ProgressRing({ pct }) {
  const R = 66;
  const C = 2 * Math.PI * R;
  const offset = C * (1 - pct / 100);

  return (
    <div className="ring">
      <svg width="150" height="150" viewBox="0 0 150 150">
        <circle className="track" cx="75" cy="75" r={R} />
        <circle
          className="prog"
          cx="75"
          cy="75"
          r={R}
          style={{ strokeDasharray: C, strokeDashoffset: offset }}
        />
      </svg>
      <div className="pct">
        <div>
          <b>{pct}%</b>
          <span>Put to Bed</span>
        </div>
      </div>
    </div>
  );
}
