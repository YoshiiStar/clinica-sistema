import { NavLink } from 'react-router-dom'
import './Header.css'

const NAV = [
  { to: '/',         label: 'Inicio',          icon: '🏥' },
  { to: '/horario',  label: 'Horarios',         icon: '📅' },
  { to: '/cita',     label: 'Citas',            icon: '📋' },
  { to: '/atencion', label: 'Atención Médica',  icon: '🩺' },
  { to: '/receta',   label: 'Recetas',          icon: '💊' },
]

export default function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <span className="brand-icon">🫀</span>
          <div>
            <span className="brand-name">Clínica El corazón </span>
            <span className="brand-sub">Sistema de Gestión</span>
          </div>
        </div>
        <nav className="header-nav">
          {NAV.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{icon}</span>
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
