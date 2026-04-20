import { TrendingDown, TrendingUp, Minus } from "lucide-react";

function Delta({ current, previous, label }) {
  const diff = current - previous;
  const pct =
    previous === 0
      ? current === 0
        ? 0
        : 100
      : Math.round((diff / previous) * 100);

  let icon, className;
  if (diff < 0) {
    icon = <TrendingDown size={14} />;
    className = "delta down"; // down is good here
  } else if (diff > 0) {
    icon = <TrendingUp size={14} />;
    className = "delta up";
  } else {
    icon = <Minus size={14} />;
    className = "delta flat";
  }

  return (
    <span className={className} title={`vs ${label}: ${previous}`}>
      {icon}
      {diff !== 0 && (
        <span>
          {diff > 0 ? "+" : ""}
          {diff} ({pct > 0 ? "+" : ""}
          {pct}%)
        </span>
      )}
    </span>
  );
}

export default function StatsCards({ stats }) {
  if (!stats) return null;

  const cards = [
    { title: "Today", data: stats.daily, vsLabel: "yesterday" },
    { title: "This Week", data: stats.weekly, vsLabel: "last week" },
    { title: "This Month", data: stats.monthly, vsLabel: "last month" },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card) => (
        <div className="stats-card" key={card.title}>
          <div className="stats-card-header">
            <h3>{card.title}</h3>
            <Delta
              current={card.data.current.total}
              previous={card.data.previous.total}
              label={card.vsLabel}
            />
          </div>

          <div className="stats-card-total">{card.data.current.total}</div>

          <div className="stats-card-breakdown">
            <span className="cig-color">{card.data.current.cigarettes} cig</span>
            <span className="separator">·</span>
            <span className="spliff-color">{card.data.current.spliffs} spliff</span>
          </div>

          <div className="stats-card-vs">
            vs {card.vsLabel}: {card.data.previous.total}
          </div>
        </div>
      ))}
    </div>
  );
}
