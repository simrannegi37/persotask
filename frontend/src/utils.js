/** Small helpers for working with tasks and the editorial masthead. */

// Is this task overdue? (due date is before today AND it isn't done yet)
export function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(task.dueDate) < today;
}

// Short, mono-friendly due date, e.g. "Jun 5".
const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
export function formatDate(dateString) {
  if (!dateString) return "";
  const d = new Date(dateString);
  return MONTHS_SHORT[d.getMonth()] + " " + d.getDate();
}

// ----- Masthead helpers -----

const ONES = ["", "First","Second","Third","Fourth","Fifth","Sixth","Seventh","Eighth","Ninth","Tenth",
  "Eleventh","Twelfth","Thirteenth","Fourteenth","Fifteenth","Sixteenth","Seventeenth","Eighteenth","Nineteenth","Twentieth",
  "Twenty-First","Twenty-Second","Twenty-Third","Twenty-Fourth","Twenty-Fifth","Twenty-Sixth","Twenty-Seventh","Twenty-Eighth","Twenty-Ninth","Thirtieth","Thirty-First"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const WEEKDAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

// Roman numerals, used for the edition year (2026 -> MMXXVI).
export function toRoman(num) {
  const map = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],
    [50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
  let r = "";
  for (const [v, s] of map) { while (num >= v) { r += s; num -= v; } }
  return r;
}

// Day-of-year (1–366), used for the edition number.
export function dayOfYear(dt) {
  const start = new Date(dt.getFullYear(), 0, 0);
  const diff = dt - start + (start.getTimezoneOffset() - dt.getTimezoneOffset()) * 60000;
  return Math.floor(diff / 86400000);
}

export const weekdayName = (dt) => WEEKDAYS[dt.getDay()];
export const monthName = (dt) => MONTHS[dt.getMonth()];
export const ordinalDay = (dt) => ONES[dt.getDate()];
