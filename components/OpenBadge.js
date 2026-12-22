import { DAYS, formatTime, isOpenNow } from "@/lib/hours";

export default function OpenBadge({ settings }) {
  const open = isOpenNow(settings);
  return (
    <p className="hours">
      <span className={open ? "badge open" : "badge shut"}>{open ? "Open now" : "Closed now"}</span>
      {formatTime(settings.open_time)} – {formatTime(settings.close_time)}
      {settings.closed_day >= 0 && ` · Closed on ${DAYS[settings.closed_day]}s`}
    </p>
  );
}
