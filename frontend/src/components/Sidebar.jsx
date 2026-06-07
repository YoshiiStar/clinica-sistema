import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const NAV = [
  { to: '/',         label: 'Inicio',         icon: '🏥', end: true },
  { to: '/horario',  label: 'Horarios',        icon: '📅' },
  { to: '/cita',     label: 'Citas',           icon: '📋' },
  { to: '/atencion', label: 'Atención Médica', icon: '🩺' },
  { to: '/receta',   label: 'Recetas',         icon: '💊' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <span className="sidebar-brand-icon">🫀</span>
          {!collapsed && (
            <div className="sidebar-brand-text">
              <span className="sidebar-brand-name">Clínica El Corazón</span>
              <span className="sidebar-brand-sub">Sistema de Gestión</span>
            </div>
          )}
        </div>
        <button className="sidebar-toggle" onClick={() => setCollapsed(c => !c)} title={collapsed ? 'Expandir' : 'Colapsar'}>
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      <nav className="sidebar-nav">
        <p className="sidebar-section-label">{!collapsed && 'MENÚ PRINCIPAL'}</p>
        {NAV.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            title={collapsed ? label : undefined}
          >
            <span className="sidebar-link-icon">{icon}</span>
            {!collapsed && <span className="sidebar-link-label">{label}</span>}
            {!collapsed && <span className="sidebar-link-arrow">›</span>}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="sidebar-footer">
          <div className="sidebar-footer-info">
            <p>📍 Av. Salud 1234, Lima</p>
            <p>📞 +51 987 654 321</p>
            <p className="sidebar-copy">© {new Date().getFullYear()} Clínica El Corazón</p>
          </div>
        </div>
      )}
    </aside>
  )
}
