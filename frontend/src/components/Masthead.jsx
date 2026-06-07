import { weekdayName, monthName, ordinalDay, dayOfYear, toRoman } from "../utils.js";

/**
 * The editorial masthead: weekday, edition line, the date spelled out as a
 * headline, and a "deck" summarising the day's counts.
 */
export default function Masthead({ active, done, overdue }) {
  const now = new Date();

  return (
    <header className="masthead">
      <div className="top-line">
        <div className="weekday">{weekdayName(now)}</div>
        <div className="edition-no">
          Edition № {dayOfYear(now)} · {toRoman(now.getFullYear())}
        </div>
      </div>
      <hr className="rule" />
      <h1>
        The {ordinalDay(now)} of <em>{monthName(now)}</em>
      </h1>
      <hr className="rule-heavy" />
      <div className="deck">
        {active} Pending
        <span className="dot">•</span>
        {done} Filed
        {overdue > 0 && (
          <>
            <span className="dot">•</span>
            {overdue} Overdue
          </>
        )}
      </div>
    </header>
  );
}
