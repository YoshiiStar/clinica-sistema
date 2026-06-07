import './Footer.css'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-inner">

        {/* Marca */}
        <div className="footer-brand">
          <span className="footer-logo">🫀</span>
          <div>
            <strong>Clínica El corazón</strong>
            <div className="footer-small">Sistema de Gestión Médica</div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="footer-grid">

          <div className="footer-box">
            <h4>📍 Dirección</h4>
            <p>Av. Salud 1234</p>
            <p>Lima - Perú</p>
          </div>

          <div className="footer-box">
            <h4>📞 Contacto</h4>
            <p>+51 987 654 321</p>
            <p>contacto@clinicaelcorazon.pe</p>
          </div>

          <div className="footer-box">
            <h4>⏰ Horario</h4>
            <p>Lunes a Viernes: 8:00 AM - 8:00 PM</p>
            <p>Sábados: 8:00 AM - 2:00 PM</p>
          </div>

          <div className="footer-box">
            <h4>🩺 Especialidades</h4>
            <p>Cardiología</p>
            <p>Pediatría</p>
            <p>Traumatología</p>
            <p>Medicina General</p>
          </div>

        </div>

        {/* Línea inferior */}
        <div className="footer-bottom">
          © {year} Clínica El corazón — Todos los derechos reservados
        </div>

      </div>
    </footer>
  )
}
