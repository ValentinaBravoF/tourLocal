import React, { useEffect, useState, useCallback } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { apiFetch } from "../../services/api";
import { getUserHeaders } from "../../services/userService";
import { parseTourDateTime } from "../../services/reservationDates";
import "./NavBar.css";

const NavBar = ({ badges = {} }) => {
  const location = useLocation();
  const [proximasCount, setProximasCount] = useState(0);

  const actualizarContador = useCallback(async () => {
    try {
      const res = await apiFetch(`/api/reservas?t=${Date.now()}`, {
        headers: getUserHeaders(),
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data)) return;

      const ahora = new Date();
      const activas = data.filter((reserva) => {
        if (reserva.estado === "cancelada") return false;
        const fechaTour = parseTourDateTime(reserva.fecha, reserva.horario);
        return (
          reserva.tipo === "upcoming" ||
          (reserva.estado === "confirmada" && (fechaTour === null || fechaTour > ahora))
        );
      });

      setProximasCount(activas.length);
    } catch {
      // Ignorar errores de red silenciosamente
    }
  }, []);

  useEffect(() => {
    actualizarContador();
  }, [location.pathname, location.key, actualizarContador]);

  useEffect(() => {
    window.addEventListener("reservas-actualizadas", actualizarContador);
    window.addEventListener("focus", actualizarContador);
    const interval = setInterval(actualizarContador, 2000);
    return () => {
      window.removeEventListener("reservas-actualizadas", actualizarContador);
      window.removeEventListener("focus", actualizarContador);
      clearInterval(interval);
    };
  }, [actualizarContador]);

  // Usamos directamente proximasCount para que no quede congelado por props del Layout
  const historyBadge = proximasCount > 0 ? proximasCount : undefined;

  const navItems = [
    {
      id: "explore",
      label: "Explorar",
      to: "/explorar",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      id: "saved",
      label: "Guardados",
      to: "/guardados",
      badge: badges.saved,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
    {
      id: "history",
      label: "Historial",
      to: "/historial",
      badge: historyBadge,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      id: "profile",
      label: "Perfil",
      to: "/perfil",
      badge: badges.profile,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
  ];

  return (
    <nav className="nav-bar">
      {navItems.map((item) => (
        <NavLink
          key={item.id}
          to={item.to}
          className={({ isActive }) =>
            `nav-bar__item ${isActive ? "nav-bar__item--active" : ""}`
          }
        >
          <div className="nav-bar__icon-container">
            <div className="nav-bar__icon">{item.icon}</div>
            {item.badge !== undefined && item.badge !== null && item.badge !== false && (
              <span className="nav-bar__badge">
                {typeof item.badge === "number" ? item.badge : ""}
              </span>
            )}
          </div>
          <span className="nav-bar__label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default NavBar;