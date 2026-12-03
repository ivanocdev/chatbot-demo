import { useState } from "react";
import PromotionForm from "../components/promotions/PromotionForm.jsx";
import PromotionsList from "../components/promotions/PromotionList.jsx";
import Modal from "../components/common/Modal";
import { Plus, X } from "lucide-react";

export default function PromotionsPage() {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="promotions-page">
      <div className="page-header">
        <div>
          <h1>Promociones</h1>
          <p className="page-subtitle">
            Crea y gestiona plantillas de marketing para los clientes
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? <X size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
          {showForm ? "Cancelar" : "Nueva promoción"}
        </button>
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} size="large">
        <PromotionForm onClose={() => setShowForm(false)} />
      </Modal>

      <PromotionsList />
    </div>
  );
}
