import { format, parseISO } from "date-fns";
import { Cigarette, Leaf, Clock } from "lucide-react";

export default function Timeline({ events }) {
  if (!events || events.length === 0) return null;

  // Group by hour for the distribution
  const hourCounts = Array(24).fill(0);
  events.forEach((e) => {
    const h = parseISO(e.smoked_at).getHours();
    hourCounts[h]++;
  });
  const maxHour = Math.max(...hourCounts, 1);

  // Only show hours 6-23 (reasonable smoking range)
  const displayHours = hourCounts
    .map((count, h) => ({ h, count }))
    .filter((d) => d.h >= 6 || d.count > 0);

  return (
    <div className="timeline-section">
      <h2 className="section-title">
        <Clock size={16} style={{ marginRight: 6, opacity: 0.5 }} />
        Today's Timeline
      </h2>

      {/* Hour distribution mini-chart */}
      <div className="hour-grid">
        {displayHours.map(({ h, count }) => (
          <div className="hour-bar-col" key={h}>
            <div className="hour-bar-track">
              <div
                className="hour-bar-fill"
                style={{ height: `${(count / maxHour) * 100}%` }}
              />
            </div>
            <span className="hour-label">{h}</span>
          </div>
        ))}
      </div>

      {/* Event list */}
      <div className="event-list">
        {[...events].reverse().slice(0, 15).map((e) => (
          <div className="event-item" key={e.id}>
            {e.type === "cigarette" ? (
              <Cigarette size={14} className="cig-color" />
            ) : (
              <Leaf size={14} className="spliff-color" />
            )}
            <span className="event-type">
              {e.type === "cigarette" ? "Cigarette" : "Spliff"}
            </span>
            <span className="event-time">
              {format(parseISO(e.smoked_at), "HH:mm")}
            </span>
          </div>
        ))}
        {events.length > 15 && (
          <div className="event-more">+{events.length - 15} more</div>
        )}
      </div>
    </div>
  );
}
