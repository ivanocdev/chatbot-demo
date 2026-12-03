import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({ isOpen, onClose, children, size = "medium" }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    // Cerrar con tecla ESC
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.body.style.overflow = "unset";
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleBackdropClick}>
      <div className={`modal-container modal-${size}`}>
        <button
          className="modal-close-btn"
          onClick={onClose}
          title="Cerrar (ESC)"
          aria-label="Cerrar"
        >
          <X size={18} aria-hidden="true" />
        </button>
        <div className="modal-content">{children}</div>
      </div>
    </div>
  );
}
