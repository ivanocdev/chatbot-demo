import { setUserBlocked } from "../../services/botApi";
import { useState, useEffect, useRef } from "react";
import Swal from "sweetalert2";
import { Ban, CircleCheck, MoreVertical } from "lucide-react";

export default function ChatMenu({ user, onUserBlocked }) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  // Cerrar menu al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    }

    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMenu]);

  const handleBlockUser = async () => {
    setShowMenu(false);

    const isBlocked = user.metadata?.blocked === true;
    const action = isBlocked ? "desbloquear" : "bloquear";
    const actionPast = isBlocked ? "desbloqueado" : "bloqueado";

    const result = await Swal.fire({
      title: `¿${action.charAt(0).toUpperCase() + action.slice(1)} usuario?`,
      text: isBlocked
        ? `${user.name || user.phone} podrá volver a enviar mensajes`
        : `${user.name || user.phone} no podrá enviar mensajes`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: isBlocked ? "#008069" : "#d33",
      cancelButtonColor: "#6b7280",
      confirmButtonText: `Sí, ${action}`,
      cancelButtonText: "Cancelar",
    });

    if (!result.isConfirmed) return;

    try {
      const data = await setUserBlocked(user.id, !isBlocked);

      await Swal.fire({
        icon: "success",
        title: `Usuario ${actionPast}`,
        text: data.message,
        timer: 1500,
        showConfirmButton: false,
      });

      onUserBlocked();
    } catch (error) {
      console.error(`Error ${action}ando usuario:`, error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || `No se pudo ${action} el usuario`,
      });
    }
  };

  return (
    // El menú vive dentro de la fila del chat: sin esto, abrirlo también
    // seleccionaba la conversación (y en móvil ocultaba la lista).
    <div
      className="chat-menu-container"
      ref={menuRef}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="chat-menu-button"
        onClick={() => setShowMenu(!showMenu)}
        aria-label="Opciones del chat"
      >
        <MoreVertical size={18} aria-hidden="true" />
      </button>

      {showMenu && (
        <div className="chat-dropdown-menu">
          <button className="chat-menu-item danger" onClick={handleBlockUser}>
            {user.metadata?.blocked ? (
              <CircleCheck size={18} aria-hidden="true" />
            ) : (
              <Ban size={18} aria-hidden="true" />
            )}
            <span>{user.metadata?.blocked ? "Desbloquear" : "Bloquear"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
