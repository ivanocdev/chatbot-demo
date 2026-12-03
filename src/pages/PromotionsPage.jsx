import { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Plus } from "lucide-react";
import PromotionForm from "../components/promotions/PromotionForm.jsx";
import PromotionsList from "../components/promotions/PromotionList.jsx";
import PromotionPreview from "../components/promotions/PromotionPreview.jsx";
import Modal from "../components/common/Modal";
import { deletePromotion, getPromotions } from "../services/promotionService";

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  // null: cerrado · "nueva" · objeto de la promoción que se edita
  const [formulario, setFormulario] = useState(null);
  const [viendo, setViendo] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setPromotions(await getPromotions());
    } catch (error) {
      console.error("Error cargando promociones:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const handleDelete = async (promo) => {
    const result = await Swal.fire({
      title: `¿Eliminar "${promo.title}"?`,
      text: "La promoción se borrará y ya no se podrá enviar.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (!result.isConfirmed) return;
    try {
      await deletePromotion(promo.id);
      setPromotions((prev) => prev.filter((p) => p.id !== promo.id));
    } catch (error) {
      Swal.fire({ icon: "error", title: "No se pudo eliminar", text: error.message });
    }
  };

  const cerrarFormulario = () => setFormulario(null);

  return (
    <div className="promotions-page">
      <div className="page-header">
        <div>
          <h1>Promociones</h1>
          <p className="page-subtitle">
            Crea y gestiona plantillas de marketing para los clientes
          </p>
        </div>
        <button className="btn-primary" onClick={() => setFormulario("nueva")}>
          <Plus size={18} aria-hidden="true" />
          Nueva promoción
        </button>
      </div>

      <Modal isOpen={formulario !== null} onClose={cerrarFormulario} size="large">
        {formulario !== null && (
          <PromotionForm
            key={formulario === "nueva" ? "nueva" : formulario.id}
            promotion={formulario === "nueva" ? null : formulario}
            onClose={cerrarFormulario}
            onSaved={() => {
              cerrarFormulario();
              cargar();
            }}
          />
        )}
      </Modal>

      <Modal isOpen={viendo !== null} onClose={() => setViendo(null)} size="small">
        {viendo && (
          <div className="promotion-view">
            <h2>{viendo.title}</h2>
            <PromotionPreview
              data={{ message: viendo.message, imagePreview: viendo.image }}
              showTip={false}
            />
          </div>
        )}
      </Modal>

      <PromotionsList
        promotions={promotions}
        loading={loading}
        onView={setViendo}
        onEdit={setFormulario}
        onDelete={handleDelete}
      />
    </div>
  );
}
