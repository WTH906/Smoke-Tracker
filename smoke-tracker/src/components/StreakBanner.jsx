import { Zap, TrendingDown } from "lucide-react";

export default function StreakBanner({ streak, target }) {
  if (!streak.underTarget && !streak.decreasing) return null;

  return (
    <div className="streak-banner">
      {streak.underTarget > 0 && (
        <div className="streak-item streak-target">
          <Zap size={18} />
          <div>
            <span className="streak-count">{streak.underTarget}</span>
            <span className="streak-label">
              {streak.underTarget === 1 ? "day" : "days"} under target
              <span className="streak-detail"> (≤{target})</span>
            </span>
          </div>
        </div>
      )}
      {streak.decreasing > 0 && (
        <div className="streak-item streak-down">
          <TrendingDown size={18} />
          <div>
            <span className="streak-count">{streak.decreasing}</span>
            <span className="streak-label">
              {streak.decreasing === 1 ? "day" : "days"} decreasing
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
