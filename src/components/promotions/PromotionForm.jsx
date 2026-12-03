import { useState } from "react";
import PromotionPreview from "./PromotionPreview";
import Swal from "sweetalert2";
import { ImagePlus, Save } from "lucide-react";
import { createPromotion, updatePromotion } from "../../services/promotionService";

const MAX_IMAGEN = 5 * 1024 * 1024;

const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function PromotionForm({ promotion, onClose, onSaved }) {
  const editando = Boolean(promotion);
  const [formData, setFormData] = useState({
    title: promotion?.title ?? "",
    message: promotion?.message ?? "",
    send_date: promotion?.send_date ?? hoyISO(),
    imagePreview: promotion?.image ?? null,
  });
  const [saving, setSaving] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > MAX_IMAGEN) {
      Swal.fire({
        icon: "warning",
        title: "Imagen muy pesada",
        text: "Usa una imagen PNG o JPG de hasta 5 MB.",
      });
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, imagePreview: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const datos = {
      title: formData.title.trim(),
      message: formData.message.trim(),
      send_date: formData.send_date,
      image: formData.imagePreview,
    };
    try {
      if (editando) {
        await updatePromotion(promotion.id, datos, promotion.status);
      } else {
        await createPromotion(datos);
      }
      await Swal.fire({
        icon: "success",
        title: editando ? "Promoción actualizada" : "Promoción creada",
        text:
          datos.send_date > hoyISO()
            ? "Quedó programada para la fecha de envío."
            : "Quedó activa.",
        timer: 1800,
        showConfirmButton: false,
      });
      onSaved?.();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "No se pudo guardar",
        text: err.message || "Intenta de nuevo.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="promotion-form-wrapper">
      <div className="form-section">
        <h2>{editando ? "Editar promoción" : "Crear nueva promoción"}</h2>

        <form id="promo-form" onSubmit={handleSubmit} className="promotion-form">
          <div className="promo-title-row">
            <div className="form-group">
              <label htmlFor="title">Título de la promoción</label>
              <input
                type="text"
                id="title"
                placeholder="Ej: Promoción 2×1 en néctares"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="send_date">Fecha de envío</label>
              <input
                type="date"
                id="send_date"
                value={formData.send_date}
                onChange={(e) =>
                  setFormData({ ...formData, send_date: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="image">Imagen de la promoción</label>
            <div className="image-upload">
              <input
                type="file"
                id="image"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="file-input"
              />
              <label htmlFor="image" className="file-label">
                {formData.imagePreview ? (
                  <img
                    src={formData.imagePreview}
                    alt="Imagen seleccionada para la promoción"
                    className="image-preview"
                  />
                ) : (
                  <div className="upload-placeholder">
                    <span className="upload-icon">
                      <ImagePlus size={40} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <p>Haz clic para subir una imagen</p>
                    <p className="upload-hint">PNG o JPG de hasta 5 MB</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="message">Mensaje de la promoción</label>
            <textarea
              id="message"
              rows="4"
              placeholder="Ej: ❗En la compra de 1 paquete de jugos llévate el segundo completamente gratis ❗🤩"
              value={formData.message}
              onChange={(e) =>
                setFormData({ ...formData, message: e.target.value })
              }
              required
            />
            <p className="char-count">{formData.message.length} caracteres</p>
          </div>
        </form>
      </div>

      <div className="preview-section">
        <PromotionPreview data={formData} />
      </div>

      {/* Fuera del <form> para quedar bajo la vista previa; form="promo-form"
          mantiene el envío con el botón de guardar */}
      <div className="form-actions promo-actions">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button
          type="submit"
          form="promo-form"
          className="btn-primary"
          disabled={saving}
        >
          <Save size={16} aria-hidden="true" />
          {saving ? "Guardando..." : editando ? "Guardar cambios" : "Guardar promoción"}
        </button>
      </div>
    </div>
  );
}
