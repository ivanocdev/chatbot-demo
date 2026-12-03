import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/AuthStore";
import {
  ChevronRight,
  ChevronLeft,
  LayoutDashboard,
  MessageCircle,
  Users,
  Package,
  Megaphone,
  LogOut,
  MoreVertical,
  X,
} from "lucide-react";

export default function Sidebar({ mobileOpen = false, onMobileClose = () => {} }) {
  const [showMenu, setShowMenu] = useState(false);
  const [collapsedPref, setCollapsed] = useState(true);
  // Abierto como menú en móvil se muestra completo, con etiquetas
  const collapsed = collapsedPref && !mobileOpen;
  const { cerrarSesion } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { id: "chats", label: "Conversaciones", icon: MessageCircle, path: "/chats" },
    { id: "customers", label: "Clientes", icon: Users, path: "/customers" },
    { id: "almacen", label: "Almacen", icon: Package, path: "/almacen" },
    { id: "promotions", label: "Promociones", icon: Megaphone, path: "/promotions" },
  ];

  const handleLogout = async () => {
    await cerrarSesion();
    navigate("/login");
  };

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "open" : ""}`}
    >
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <img className="logo-icon" src="/logo.svg" alt="" width="32" height="32" />
          {!collapsed && <h2 className="logo-text">PediBot</h2>}
        </div>
        <button
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsedPref)}
          title={collapsed ? "Expandir" : "Colapsar"}
        >
          {collapsed ? (
            <ChevronRight size={16} strokeWidth={2.5} />
          ) : (
            <ChevronLeft size={16} strokeWidth={2.5} />
          )}
        </button>
        <button
          type="button"
          className="sidebar-close-btn"
          onClick={onMobileClose}
          aria-label="Cerrar menú"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${isActive(item.path) ? "active" : ""}`}
            onClick={() => {
              navigate(item.path);
              onMobileClose();
            }}
            title={collapsed ? item.label : ""}
          >
            <item.icon className="nav-icon" size={20} strokeWidth={2} aria-hidden="true" />
            {!collapsed && <span className="nav-label">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="profile-avatar">A</div>
          {!collapsed && (
            <>
              <div className="profile-info">
                <p className="profile-name">Admin</p>
                <p className="profile-role">Administrador</p>
              </div>
              <button
                className="profile-menu-btn"
                onClick={() => setShowMenu(!showMenu)}
                aria-label="Opciones de la cuenta"
              >
                <MoreVertical size={18} />
              </button>
            </>
          )}
        </div>

        {showMenu && !collapsed && (
          <div className="profile-menu">
            <button
              className="profile-menu-item danger"
              onClick={() => {
                setShowMenu(false);
                handleLogout();
              }}
            >
              <LogOut size={18} aria-hidden="true" />
              <span>Salir</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
