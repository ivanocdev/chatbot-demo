import { CalendarDays, Eye, Megaphone, Pencil, Send, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { parseFechaLocal } from "../../utils/fechas";

const STATUS_CLASS = {
  activa: "status-success",
  programada: "status-info",
  finalizada: "status-neutral",
};

function etiquetaFecha(promo) {
  if (!promo.send_date) return "Sin fecha";
  const fecha = format(parseFechaLocal(promo.send_date), "d 'de' MMMM", { locale: es });
  return promo.status === "programada" ? `Se envía el ${fecha}` : `Enviada el ${fecha}`;
}

export default function PromotionsList({ promotions, loading, onView, onEdit, onDelete }) {
  return (
    <div className="promotions-list">
      <h2>Promociones creadas</h2>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Cargando promociones...</p>
        </div>
      ) : promotions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Megaphone size={56} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <h2>Aún no hay promociones</h2>
          <p>Crea la primera con el botón “Nueva promoción”.</p>
        </div>
      ) : (
        <div className="promotions-grid">
          {promotions.map((promo) => (
            <div key={promo.id} className="promotion-card">
              <div className="promotion-image-container">
                {promo.image ? (
                  <img src={promo.image} alt={promo.title} className="promotion-image" />
                ) : (
                  <div className="promotion-image-empty" aria-hidden="true">
                    <Megaphone size={40} strokeWidth={1.5} />
                  </div>
                )}
                <span className={`promotion-status ${STATUS_CLASS[promo.status] ?? ""}`}>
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
                      Enviado a {promo.sent_to} {promo.sent_to === 1 ? "cliente" : "clientes"}
                    </span>
                  </div>
                  <div className="stat-item">
                    <CalendarDays className="stat-icon" size={15} aria-hidden="true" />
                    <span className="stat-text">{etiquetaFecha(promo)}</span>
                  </div>
                </div>

                <div className="promotion-actions">
                  <button className="btn-action" onClick={() => onView(promo)}>
                    <Eye size={15} aria-hidden="true" /> Ver
                  </button>
                  <button className="btn-action" onClick={() => onEdit(promo)}>
                    <Pencil size={15} aria-hidden="true" /> Editar
                  </button>
                  <button className="btn-action danger" onClick={() => onDelete(promo)}>
                    <Trash2 size={15} aria-hidden="true" /> Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
