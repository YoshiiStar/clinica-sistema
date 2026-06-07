import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { medicoService } from '../services/api.js'
import { pacienteService } from '../services/api.js'
import { citaService } from '../services/api.js'
import { horarioService } from '../services/api.js'
import './Home.css'

export default function Home() {

  const [stats, setStats] = useState({
    medicos: 0,
    pacientes: 0,
    citas: 0,
    horarios: 0
  })

  useEffect(() => {
    const load = async () => {
      const results = await Promise.allSettled([
        medicoService.listar(),
        pacienteService.listar(),
        citaService.listar(),
        horarioService.listar(),
      ])

      setStats({
        medicos:   Array.isArray(results[0].value) ? results[0].value.length : 0,
        pacientes: Array.isArray(results[1].value) ? results[1].value.length : 0,
        citas:     Array.isArray(results[2].value) ? results[2].value.length : 0,
        horarios:  Array.isArray(results[3].value) ? results[3].value.length : 0,
      })
    }

    load()
  }, [])

  const modules = [
    {
      to: '/horario',
      icon: '📅',
      title: 'Horarios',
      desc: 'Gestiona horarios de consultorios, médicos y disponibilidad.',
      color: '#0d9488'
    },
    {
      to: '/cita',
      icon: '📋',
      title: 'Citas',
      desc: 'Administra citas médicas de pacientes.',
      color: '#6366f1'
    },
    {
      to: '/atencion',
      icon: '🩺',
      title: 'Atención Médica',
      desc: 'Registra diagnósticos y seguimiento.',
      color: '#0ea5e9'
    },
    {
      to: '/receta',
      icon: '💊',
      title: 'Recetas',
      desc: 'Emite recetas médicas con detalle.',
      color: '#f59e0b'
    },
  ]

  return (
    <div className="home">

      {/* HERO */}
      <section className="home-hero">
        <div>
          <p className="hero-eyebrow">Sistema de Gestión Médica</p>
          <h1 className="hero-title">
            Bienvenido a <br />
            <em>Clínica El Corazón</em>
          </h1>
          <p className="hero-desc">
            Plataforma integral para la gestión de horarios, citas,
            atenciones y recetas médicas.
          </p>
        </div>

        <div className="hero-pulse">🫀</div>
      </section>

      {/* STATS */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👨‍⚕️</div>
          <div>
            <h3>{stats.medicos}</h3>
            <p>Médicos</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div>
            <h3>{stats.pacientes}</h3>
            <p>Pacientes</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div>
            <h3>{stats.citas}</h3>
            <p>Citas</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🗓️</div>
          <div>
            <h3>{stats.horarios}</h3>
            <p>Horarios</p>
          </div>
        </div>
      </div>

      {/* MODULES */}
      <h2 className="section-title">Módulos del Sistema</h2>
      <div className="modules-grid">
        {modules.map(m => (
          <Link key={m.to} to={m.to} className="module-card">
            <div className="module-icon">{m.icon}</div>
            <div className="module-body">
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
            </div>
            <span className="module-arrow" style={{ color: m.color }}>→</span>
          </Link>
        ))}
      </div>

      {/* INSTITUTIONAL INFO */}
      <h2 className="section-title">Nuestra Institución</h2>
      <div className="info-grid">

        <div className="info-card">
          <div className="info-image">
            <img src="/images/mision.png" alt="Misión" />
          </div>
          <div className="info-content">
            <h3>Misión</h3>
            <p>
              Brindar atención médica integral y humanizada,
              apoyada en tecnología moderna para garantizar
              calidad y seguridad en cada consulta.
            </p>
          </div>
        </div>

        <div className="info-card">
          <div className="info-image">
            <img src="/images/vision.png" alt="Visión" />
          </div>
          <div className="info-content">
            <h3>Visión</h3>
            <p>
              Ser una clínica referente en innovación tecnológica
              y excelencia médica.
            </p>
          </div>
        </div>

        <div className="info-card">
          <div className="info-image">
            <img src="/images/valores.png" alt="Valores" />
          </div>
          <div className="info-content">
            <h3>Valores</h3>
            <p>
              Ética profesional, empatía, responsabilidad,
              innovación continua y compromiso con la salud.
            </p>
          </div>
        </div>

      </div>

    </div>
  )
}