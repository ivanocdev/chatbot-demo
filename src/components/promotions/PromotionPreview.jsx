import { Lightbulb } from "lucide-react";

export default function PromotionPreview({ data, showHeading = true, showTip = true }) {
  return (
    <div className="promotion-preview">
      {showHeading && (
        <>
          <h3>Vista previa</h3>
          <p className="preview-subtitle">Así se verá tu promoción en WhatsApp</p>
        </>
      )}

      <div className="whatsapp-preview">
        <div className="whatsapp-header">
          <div className="whatsapp-avatar">
            <img src="/logo.svg" alt="" width="40" height="40" />
          </div>
          <div className="whatsapp-info">
            <p className="whatsapp-name">PediBot</p>
            <p className="whatsapp-status">en línea</p>
          </div>
        </div>

        <div className="whatsapp-messages">
          <div className="message-bubble-preview incoming">
            {data.imagePreview && (
              <div className="message-image">
                <img src={data.imagePreview} alt="Promoción" />
              </div>
            )}
            <div className="message-content-preview">
              <p className="message-text-preview">
                {data.message || "El mensaje de tu promoción aparecerá aquí..."}
              </p>
              <span className="message-time-preview">10:30</span>
            </div>
          </div>
        </div>
      </div>

      {showTip && (
        <div className="preview-info">
          <Lightbulb size={16} aria-hidden="true" />
          <p>
            <strong>Tip:</strong> Usa emojis para hacer tu mensaje más atractivo
          </p>
        </div>
      )}
    </div>
  );
}
