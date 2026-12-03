import { useState } from "react";
import PromotionPreview from "./PromotionPreview";
import Swal from "sweetalert2";
import { ImagePlus, Save } from "lucide-react";

export default function PromotionForm({ onClose }) {
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    image: null,
    imagePreview: null,
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({
          ...formData,
          image: file,
          imagePreview: reader.result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Promoción guardada:", formData);
    Swal.fire({
      icon: "info",
      title: "Promoción creada",
      text: "El guardado y envío de promociones está pendiente en esta demo.",
    });
  };

  return (
    <div className="promotion-form-wrapper">
      <div className="form-section">
        <h2>Crear nueva promoción</h2>

        <form id="promo-form" onSubmit={handleSubmit} className="promotion-form">
          <div className="form-group">
            <label htmlFor="title">Título de la promoción</label>
            <input
              type="text"
              id="title"
              placeholder="Ej: Promoción 2x1 en néctares FRUTALIA"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="image">Imagen de la promoción</label>
            <div className="image-upload">
              <input
                type="file"
                id="image"
                accept="image/*"
                onChange={handleImageChange}
                className="file-input"
              />
              <label htmlFor="image" className="file-label">
                {formData.imagePreview ? (
                  <img
                    src={formData.imagePreview}
                    alt="Preview"
                    className="image-preview"
                  />
                ) : (
                  <div className="upload-placeholder">
                    <span className="upload-icon">
                      <ImagePlus size={40} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <p>Haz clic para subir una imagen</p>
                    <p className="upload-hint">PNG, JPG hasta 5MB</p>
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
              placeholder="Ej: ❗En la compra de 1 paquete de jugosa llévate el segundo completamente gratis ❗🤩"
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
        <button type="submit" form="promo-form" className="btn-primary">
          <Save size={16} aria-hidden="true" />
          Guardar promoción
        </button>
      </div>
    </div>
  );
}
