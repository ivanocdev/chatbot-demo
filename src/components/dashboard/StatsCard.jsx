import { TrendingUp, TrendingDown } from "lucide-react";

/**
 * trendIcon=false para textos que no son una tendencia ("Último mes",
 * "2 programadas"): se muestran en gris y sin flecha.
 */
export default function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  trendUp,
  trendIcon = true,
}) {
  const TrendIcon = trendUp ? TrendingUp : TrendingDown;
  const trendClass = !trendIcon ? "trend-neutral" : trendUp ? "trend-up" : "trend-down";

  return (
    <div className="stats-card">
      <div className="stats-icon">
        <Icon size={24} aria-hidden="true" />
      </div>
      <div className="stats-content">
        <p className="stats-title">{title}</p>
        <h3 className="stats-value">{value}</h3>
        {trend && (
          <p className={`stats-trend ${trendClass}`}>
            {trendIcon && <TrendIcon size={14} aria-hidden="true" />} {trend}
          </p>
        )}
      </div>
    </div>
  );
}
