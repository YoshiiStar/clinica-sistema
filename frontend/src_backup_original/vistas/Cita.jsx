import { useEffect, useState } from 'react'
import { citaService, pacienteService, horarioService } from '../services/api.js'

const TABS = ['Citas', 'Pacientes']

const ESTADO_COLORS = {
  PROGRAMADA: 'badge-info',
  ATENDIDA: 'badge-success',
  CANCELADA: 'badge-danger',
  PENDIENTE: 'badge-warning',
}

export default function Cita() {

  const [tab, setTab] = useState(0)
  const [citas, setCitas] = useState([])
  const [pacientes, setPacientes] = useState([])
  const [horarios, setHorarios] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)
  const [detalleCita, setDetalleCita] = useState(null) // null | 'tabla' | {objeto}

  // ================= CARGA =================
  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const citasData = await citaService.detalleTodos()
      setCitas(Array.isArray(citasData) ? citasData : [])
      const pacientesData = await pacienteService.listar()
      setPacientes(Array.isArray(pacientesData) ? pacientesData : [])
      const horariosData = await horarioService.listar()
      setHorarios(Array.isArray(horariosData) ? horariosData : [])
    } catch (e) {
      console.error(e)
      setError('Error al cargar datos')
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const deleteCita = async (id) => {
    if (!confirm('Eliminar cita?')) return
    await citaService.quitar(id)
    load()
  }

  const deletePaciente = async (id) => {
    if (!confirm('Eliminar paciente?')) return
    await pacienteService.quitar(id)
    load()
  }

  const verDetalleCita = async (id) => {
    try {
      const data = await citaService.detalle(id)
      setDetalleCita(data)
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Gestion de Citas</h1>
        <p>Administra pacientes y citas medicas</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="flex-between mb-2">
          <div className="tabs" style={{ flex: 1, maxWidth: 360 }}>
            {TABS.map((t, i) => (
              <button key={i} className={`tab ${tab === i ? 'active' : ''}`} onClick={() => setTab(i)}>
                {t}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {tab === 0 && (
              <button className="btn btn-secondary" onClick={() => setDetalleCita('tabla')}>
                📊 Ver Detalle
              </button>
            )}
            <button className="btn btn-primary" onClick={() => setModal(tab)}>
              + Nuevo
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">Cargando...</div>
        ) : (
          <>
            {tab === 0 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Paciente</th>
                      <th>Horario</th>
                      <th>Fecha Cita</th>
                      <th>Precio</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {citas.map(d => (
                      <tr key={d.cita.id}>
                        <td><strong>#{d.cita.id}</strong></td>
                        <td>👤 {d.paciente?.nombre}</td>
                        <td>
                          📅 {d.horario?.fecha}<br />
                          🏥 Cons. {d.horario?.consultorio}<br />
                          ⏰ {d.periodo?.horaInicio} - {d.periodo?.horaFin}
                        </td>
                        <td>{d.cita.fecha}</td>
                        <td>S/. {Number(d.cita.precio).toFixed(2)}</td>
                        <td>
                          <span className={`badge ${ESTADO_COLORS[d.cita.estado]}`}>{d.cita.estado}</span>
                        </td>
                        <td style={{ display: 'flex', gap: '4px' }}>
                          <button className="btn btn-info btn-sm" title="Ver detalle" onClick={() => verDetalleCita(d.cita.id)}>
                            👁️
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteCita(d.cita.id)}>
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 1 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th><th>Nombre</th><th>DNI</th><th>Telefono</th><th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pacientes.map(p => (
                      <tr key={p.id}>
                        <td><strong>#{p.id}</strong></td>
                        <td>👤 {p.nombre}</td>
                        <td>{p.dni}</td>
                        <td>{p.telefono}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => deletePaciente(p.id)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {modal === 0 && (
        <CitaForm pacientes={pacientes} horarios={horarios} onClose={() => setModal(null)} onSaved={load} />
      )}
      {modal === 1 && (
        <PacienteForm onClose={() => setModal(null)} onSaved={load} />
      )}

      {/* Tabla detalle completo - se abre directo al presionar "Ver Detalle" */}
      {detalleCita === 'tabla' && (
        <TablaDetalleModal
          citas={citas}
          onVerDetalle={verDetalleCita}
          onClose={() => setDetalleCita(null)}
        />
      )}

      {/* Detalle individual - se abre desde el ojo en la tabla o desde la tabla detalle */}
      {detalleCita && detalleCita !== 'tabla' && (
        <DetalleCitaModal
          detalle={detalleCita}
          onClose={() => setDetalleCita(null)}
          onVolver={() => setDetalleCita('tabla')}
        />
      )}
    </div>
  )
}

// ================= TABLA DETALLE COMPLETO =================
function TablaDetalleModal({ citas, onVerDetalle, onClose }) {
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: '95vw', width: '100%', maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h2 style={{ margin: 0 }}>🔍 Detalle de todas las Citas</h2>
          <button className="btn btn-ghost" onClick={onClose}>✕ Cerrar</button>
        </div>

        {citas.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#9ca3af', padding: '32px' }}>No hay citas registradas</p>
        ) : (
          <div style={{ overflowX: 'auto', overflowY: 'auto', flex: 1 }}>
            <table style={{ minWidth: '900px', width: '100%' }}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>👤 Paciente</th>
                  <th>DNI</th>
                  <th>📞 Teléfono</th>
                  <th>🩺 Médico</th>
                  <th>Especialidad</th>
                  <th>📅 Fecha Horario</th>
                  <th>🏥 Consultorio</th>
                  <th>⏰ Hora</th>
                  <th>📆 Fecha Cita</th>
                  <th>💰 Precio</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {citas.map(d => (
                  <tr key={d.cita.id}>
                    <td><strong>#{d.cita.id}</strong></td>
                    <td>{d.paciente?.nombre ?? '—'}</td>
                    <td>{d.paciente?.dni ?? '—'}</td>
                    <td>{d.paciente?.telefono ?? '—'}</td>
                    <td>{d.medico?.nombre ?? '—'}</td>
                    <td>{d.medico?.especialidad ?? '—'}</td>
                    <td>{d.horario?.fecha ?? '—'}</td>
                    <td>Cons. {d.horario?.consultorio ?? '—'}</td>
                    <td>{d.periodo?.horaInicio ?? '—'} - {d.periodo?.horaFin ?? '—'}</td>
                    <td>{d.cita.fecha ?? '—'}</td>
                    <td>S/. {Number(d.cita.precio).toFixed(2)}</td>
                    <td><span style={estadoStyle(d.cita.estado)}>{d.cita.estado}</span></td>
                    <td>
                      <button
                        className="btn btn-info btn-sm"
                        onClick={() => onVerDetalle(d.cita.id)}
                        title="Ver detalle completo"
                      >
                        👁️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// ================= DETALLE INDIVIDUAL =================
function DetalleCitaModal({ detalle, onClose, onVolver }) {
  const { cita, paciente, horario, medico, periodo } = detalle

  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: 480 }}>
        <h2>🔍 Detalle de Cita #{cita?.id}</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
          <div style={sectionStyle}>
            <h4 style={sectionTitle}>📋 Información de la Cita</h4>
            <p><strong>Fecha:</strong> {cita?.fecha}</p>
            <p><strong>Precio:</strong> S/. {Number(cita?.precio).toFixed(2)}</p>
            <p><strong>Estado:</strong> <span style={estadoStyle(cita?.estado)}>{cita?.estado}</span></p>
          </div>

          <div style={sectionStyle}>
            <h4 style={sectionTitle}>👤 Paciente</h4>
            <p><strong>Nombre:</strong> {paciente?.nombre ?? '—'}</p>
            <p><strong>DNI:</strong> {paciente?.dni ?? '—'}</p>
            <p><strong>Teléfono:</strong> {paciente?.telefono ?? '—'}</p>
          </div>

          <div style={sectionStyle}>
            <h4 style={sectionTitle}>🩺 Médico</h4>
            <p><strong>Nombre:</strong> {medico?.nombre ?? '—'}</p>
            <p><strong>Especialidad:</strong> {medico?.especialidad ?? '—'}</p>
          </div>

          <div style={sectionStyle}>
            <h4 style={sectionTitle}>📅 Horario</h4>
            <p><strong>Fecha:</strong> {horario?.fecha ?? '—'}</p>
            <p><strong>Consultorio:</strong> {horario?.consultorio ?? '—'}</p>
            <p><strong>Hora:</strong> {periodo?.horaInicio ?? '—'} - {periodo?.horaFin ?? '—'}</p>
          </div>
        </div>

        <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary" onClick={onVolver}>← Volver a tabla</button>
          <button className="btn btn-ghost" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  )
}

// ================= ESTILOS =================
const sectionStyle = {
  background: '#f0fdfa',
  borderRadius: '8px',
  padding: '10px 14px',
  borderLeft: '3px solid #0d9488',
}

const sectionTitle = {
  margin: '0 0 6px 0',
  fontSize: '14px',
  color: '#0d9488',
}

const estadoStyle = (estado) => ({
  padding: '2px 10px',
  borderRadius: '12px',
  fontSize: '12px',
  fontWeight: 'bold',
  background:
    estado === 'ATENDIDA' ? '#dcfce7' :
    estado === 'CANCELADA' ? '#fee2e2' :
    estado === 'PROGRAMADA' ? '#dbeafe' : '#fef9c3',
  color:
    estado === 'ATENDIDA' ? '#166534' :
    estado === 'CANCELADA' ? '#991b1b' :
    estado === 'PROGRAMADA' ? '#1e40af' : '#854d0e',
})

// ================= CITA FORM =================
function CitaForm({ pacientes, horarios, onClose, onSaved }) {
  const [form, setForm] = useState({ pacienteId: '', horarioId: '', fecha: '', precio: '', estado: 'PROGRAMADA' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async () => {
    await citaService.grabar({
      ...form,
      pacienteId: Number(form.pacienteId),
      horarioId: Number(form.horarioId),
      precio: parseFloat(form.precio),
    })
    onSaved(); onClose()
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Nueva Cita</h2>
        <select value={form.pacienteId} onChange={set('pacienteId')}>
          <option value="">Paciente...</option>
          {pacientes.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
        <select value={form.horarioId} onChange={set('horarioId')}>
          <option value="">Horario...</option>
          {horarios.map(h => <option key={h.id} value={h.id}>{h.fecha} - Cons {h.consultorio}</option>)}
        </select>
        <input type="date" value={form.fecha} onChange={set('fecha')} />
        <input type="number" placeholder="Precio" value={form.precio} onChange={set('precio')} />
        <button className="btn btn-primary" onClick={submit}>Guardar</button>
        <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
      </div>
    </div>
  )
}

// ================= PACIENTE FORM =================
function PacienteForm({ onClose, onSaved }) {
  const [form, setForm] = useState({ nombre: '', dni: '', telefono: '' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async () => {
    await pacienteService.grabar(form)
    onSaved(); onClose()
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Nuevo Paciente</h2>
        <input placeholder="Nombre" value={form.nombre} onChange={set('nombre')} />
        <input placeholder="DNI" value={form.dni} onChange={set('dni')} />
        <input placeholder="Telefono" value={form.telefono} onChange={set('telefono')} />
        <button className="btn btn-primary" onClick={submit}>Guardar</button>
        <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
      </div>
    </div>
  )
}
