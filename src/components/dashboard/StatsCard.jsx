import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatsCard({ title, value, icon: Icon, trend, trendUp }) {
  const TrendIcon = trendUp ? TrendingUp : TrendingDown;

  return (
    <div className="stats-card">
      <div className="stats-icon">
        <Icon size={24} aria-hidden="true" />
      </div>
      <div className="stats-content">
        <p className="stats-title">{title}</p>
        <h3 className="stats-value">{value}</h3>
        {trend && (
          <p className={`stats-trend ${trendUp ? "trend-up" : "trend-down"}`}>
            <TrendIcon size={14} aria-hidden="true" /> {trend}
          </p>
        )}
      </div>
    </div>
  );
}
