import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";

export default function Layout() {
  const location = useLocation();
  // Menú lateral en móvil (en escritorio el sidebar siempre está visible)
  const [menuOpen, setMenuOpen] = useState(false);

  // Determinar página actual basado en pathname
  const getCurrentPage = () => {
    const path = location.pathname;
    if (path.includes("/chats")) return "chats";
    if (path.includes("/customers")) return "customers";
    if (path.includes("/almacen")) return "almacen";
    if (path.includes("/promotions")) return "promotions";
    return "dashboard";
  };

  return (
    <div className="app-layout">
      <header className="mobile-topbar">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
        >
          <Menu size={22} aria-hidden="true" />
        </button>
        <img src="/logo.svg" alt="" width="28" height="28" />
        <span className="mobile-topbar-title">PediBot</span>
      </header>

      <Sidebar
        currentPage={getCurrentPage()}
        mobileOpen={menuOpen}
        onMobileClose={() => setMenuOpen(false)}
      />
      {menuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
