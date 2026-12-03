import { CalendarDays, Eye, Pencil, Send, Trash2 } from "lucide-react";

export default function PromotionsList() {
  // Sample campaigns. The images live in /public/promos so the demo
  // doesn't depend on third-party URLs.
  const promotions = [
    {
      id: 1,
      title: "2x1 en néctar de mango",
      message: "🥭 Compra un paquete de néctar de mango y llévate el segundo gratis...",
      image: "/promos/mango.svg",
      status: "activa",
      sentTo: 245,
      date: "Esta semana",
    },
    {
      id: 2,
      title: "Semana de la guayaba",
      message: "🤩 15% de descuento en bebida de guayaba al pedir por WhatsApp...",
      image: "/promos/guayaba.svg",
      status: "programada",
      sentTo: 0,
      date: "Próximo lunes",
    },
    {
      id: 3,
      title: "Combo surtido del mes",
      message: "🎁 Arma tu combo con 4 sabores y paga solo 3...",
      image: "/promos/combo.svg",
      status: "finalizada",
      sentTo: 189,
      date: "Mes pasado",
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "activa":
        return "status-success";
      case "programada":
        return "status-info";
      case "finalizada":
        return "status-neutral";
      default:
        return "";
    }
  };

  return (
    <div className="promotions-list">
      <h2>Promociones Creadas</h2>

      <div className="promotions-grid">
        {promotions.map((promo) => (
          <div key={promo.id} className="promotion-card">
            <div className="promotion-image-container">
              <img
                src={promo.image}
                alt={promo.title}
                className="promotion-image"
              />
              <span
                className={`promotion-status ${getStatusColor(promo.status)}`}
              >
                {promo.status}
              </span>
            </div>

            <div className="promotion-content">
              <h3 className="promotion-title">{promo.title}</h3>
              <p className="promotion-message">{promo.message}</p>

              <div className="promotion-stats">
                <div className="stat-item">
                  <Send className="stat-icon" size={15} aria-hidden="true" />
                  <span className="stat-text">
                    Enviado a {promo.sentTo} clientes
                  </span>
                </div>
                <div className="stat-item">
                  <CalendarDays className="stat-icon" size={15} aria-hidden="true" />
                  <span className="stat-text">{promo.date}</span>
                </div>
              </div>

              <div className="promotion-actions">
                <button className="btn-action">
                  <Eye size={15} aria-hidden="true" /> Ver
                </button>
                <button className="btn-action">
                  <Pencil size={15} aria-hidden="true" /> Editar
                </button>
                <button className="btn-action danger">
                  <Trash2 size={15} aria-hidden="true" /> Eliminar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
