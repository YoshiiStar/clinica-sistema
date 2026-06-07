import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { medicoService, pacienteService, citaService, horarioService } from '../services/api.js'
import './Home.css'

const MODULES = [
  {
    to: '/horario',
    icon: '📅',
    title: 'Horarios',
    desc: 'Gestiona horarios de consultorios, médicos y disponibilidad por período.',
    color: '#0d9488',
    bg: 'rgba(13,148,136,0.1)',
  },
  {
    to: '/cita',
    icon: '📋',
    title: 'Citas',
    desc: 'Administra citas médicas, registra pacientes y controla el estado.',
    color: '#6366f1',
    bg: 'rgba(99,102,241,0.1)',
  },
  {
    to: '/atencion',
    icon: '🩺',
    title: 'Atención Médica',
    desc: 'Registra diagnósticos, observaciones y seguimiento clínico.',
    color: '#0ea5e9',
    bg: 'rgba(14,165,233,0.1)',
  },
  {
    to: '/receta',
    icon: '💊',
    title: 'Recetas',
    desc: 'Emite recetas médicas y gestiona el inventario de medicamentos.',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.1)',
  },
]

const INSTITUCIONAL = [
  {
    icon: '🎯',
    title: 'Misión',
    text: 'Brindar atención médica integral y humanizada, apoyada en tecnología moderna para garantizar calidad y seguridad en cada consulta.',
  },
  {
    icon: '🌟',
    title: 'Visión',
    text: 'Ser una clínica referente en innovación tecnológica y excelencia médica, mejorando la calidad de vida de nuestra comunidad.',
  },
  {
    icon: '💡',
    title: 'Valores',
    text: 'Ética profesional, empatía, responsabilidad, innovación continua y compromiso con la salud de nuestros pacientes.',
  },
]

export default function Home() {
  const [stats, setStats] = useState({ medicos: 0, pacientes: 0, citas: 0, horarios: 0 })

  useEffect(() => {
    const load = async () => {
      const [m, p, c, h] = await Promise.allSettled([
        medicoService.listar(),
        pacienteService.listar(),
        citaService.listar(),
        horarioService.listar(),
      ])
      setStats({
        medicos:   Array.isArray(m.value) ? m.value.length : 0,
        pacientes: Array.isArray(p.value) ? p.value.length : 0,
        citas:     Array.isArray(c.value) ? c.value.length : 0,
        horarios:  Array.isArray(h.value) ? h.value.length : 0,
      })
    }
    load()
  }, [])

  return (
    <div className="home">

      {/* HERO */}
      <section className="home-hero">
        <div>
          <p className="hero-eyebrow">Sistema de Gestión Médica</p>
          <h1 className="hero-title">
            Bienvenido a<br />
            <em>Clínica El Corazón</em>
          </h1>
          <p className="hero-desc">
            Plataforma integral para la gestión de horarios, citas,
            atenciones médicas y recetas. Todo en un solo lugar.
          </p>
        </div>
        <div className="hero-pulse">🫀</div>
      </section>

      {/* STATS */}
      <div className="stats-grid">
        {[
          { icon: '👨‍⚕️', value: stats.medicos,   label: 'Médicos Activos' },
          { icon: '👥', value: stats.pacientes, label: 'Pacientes' },
          { icon: '📋', value: stats.citas,     label: 'Citas Registradas' },
          { icon: '🗓️', value: stats.horarios,  label: 'Horarios' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon-box">{s.icon}</div>
            <div className="stat-info">
              <h3>{s.value}</h3>
              <p>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* MÓDULOS */}
      <h2 className="home-section-title">Módulos del Sistema</h2>
      <div className="modules-grid">
        {MODULES.map(m => (
          <Link
            key={m.to}
            to={m.to}
            className="module-card"
            style={{ '--module-color': m.color, '--module-bg': m.bg }}
          >
            <div className="module-icon-box">{m.icon}</div>
            <div className="module-body">
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
            </div>
            <span className="module-arrow">›</span>
          </Link>
        ))}
      </div>

      {/* INSTITUCIONAL */}
      <h2 className="home-section-title">Nuestra Institución</h2>
      <div className="info-grid">
        {INSTITUCIONAL.map((item, i) => (
          <div key={i} className="info-card">
            <div className="info-image">
              <span className="info-image-placeholder">{item.icon}</span>
            </div>
            <div className="info-content">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
