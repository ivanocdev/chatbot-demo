import StatsCard from "../components/dashboard/StatsCard";
import RecentTickets from "../components/dashboard/RecentTickets";
import { useState, useEffect } from "react";
import { getSalesStats } from "../services/salesService";
import { Wallet, MessageCircle, Megaphone } from "lucide-react";

export default function DashboardPage() {
  const [stats, setStats] = useState([
    {
      title: "Ventas totales",
      value: "0",
      icon: Wallet,
      trend: "",
      trendUp: true,
    },
    {
      title: "Conversaciones activas",
      value: "0",
      icon: MessageCircle,
      trend: "",
      trendUp: true,
    },
    /*{
      title: "Tickets Pendientes",
      value: "12",
      icon: "🎫",
      trend: "-3",
      trendUp: false,
    },*/
    {
      title: "Promociones activas",
      value: "0",
      icon: Megaphone,
      trend: "",
      trendUp: true,
    },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getSalesStats();
      setStats([
        {
          title: "Ventas totales",
          value: `$${data.totalSales.toLocaleString()}`,
          icon: Wallet,
          trend: `${data.salesCount} ventas`,
          trendUp: true,
        },
        {
          title: "Conversaciones activas",
          value: String(data.activeChats),
          icon: MessageCircle,
          trend: "Último mes",
          trendUp: true,
          trendIcon: false,
        },
        {
          title: "Promociones activas",
          value: String(data.activePromotions),
          icon: Megaphone,
          trend:
            data.scheduledPromotions === 1
              ? "1 programada"
              : `${data.scheduledPromotions} programadas`,
          trendUp: true,
          trendIcon: false,
        },
      ]);
    } catch (error) {
      console.error("Error cargando estadísticas:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="page-header">
          <h1>Dashboard</h1>
        </div>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Cargando datos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Resumen general de chatbot y ventas</p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      <div className="dashboard-content">
        <RecentTickets />
      </div>
    </div>
  );
}
