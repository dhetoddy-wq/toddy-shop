export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const minutes = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export function formatTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

// Always judged by Kerala time, wherever the visitor is.
export function isOpenNow({ open_time, close_time, closed_day }, now = new Date()) {
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const time = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  let day = ist.getUTCDay();
  const open = minutes(open_time);
  const close = minutes(close_time);
  if (close > open) return day !== closed_day && time >= open && time < close;
  // Hours that run past midnight belong to the day they started.
  if (time >= open) return day !== closed_day;
  if (time < close) return (day + 6) % 7 !== closed_day;
  return false;
}
