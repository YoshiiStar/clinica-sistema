import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { citaService, pacienteService, horarioService } from '../services/api.js'
import { useToast }   from '../hooks/useToast.js'
import { useConfirm } from '../hooks/useConfirm.js'
import ToastContainer from '../components/Toast.jsx'
import ConfirmModal   from '../components/ConfirmModal.jsx'

const TABS = ['Citas', 'Pacientes']

const ESTADOS = ['TODAS', 'PROGRAMADA', 'PENDIENTE', 'ATENDIDA', 'CANCELADA']

const ESTADO_COLORS = {
  PROGRAMADA: 'badge-info',
  ATENDIDA:   'badge-success',
  CANCELADA:  'badge-danger',
  PENDIENTE:  'badge-warning',
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function Cita() {
  const navigate = useNavigate()

  const [tab, setTab]           = useState(0)
  const [citas, setCitas]       = useState([])
  const [pacientes, setPacientes] = useState([])
  const [horarios, setHorarios] = useState([])
  const [loading, setLoading]   = useState(false)
  const [modal, setModal]       = useState(null)
  const [detalleCita, setDetalleCita] = useState(null)
  const [search, setSearch]     = useState('')
  const [filtroEstado, setFiltroEstado] = useState('TODAS')

  const { toasts, toast }                             = useToast()
  const { confirm, confirmState, handleConfirm, handleCancel } = useConfirm()

  const q = search.toLowerCase()

  const load = async () => {
    setLoading(true)
    try {
      const [citasRes, pacientesRes, horariosRes] = await Promise.allSettled([
        citaService.detalleTodos(),
        pacienteService.listar(),
        horarioService.listar(),
      ])
      if (citasRes.status === 'fulfilled')    setCitas(Array.isArray(citasRes.value) ? citasRes.value : [])
      if (pacientesRes.status === 'fulfilled') setPacientes(Array.isArray(pacientesRes.value) ? pacientesRes.value : [])
      if (horariosRes.status === 'fulfilled')  setHorarios(Array.isArray(horariosRes.value) ? horariosRes.value : [])
    } catch {
      toast.error('Error al cargar datos')
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const deleteCita = async (id) => {
    const ok = await confirm('¿Deseas eliminar esta cita? Esta acción no se puede deshacer.')
    if (!ok) return
    try { await citaService.quitar(id); await load(); toast.success('Cita eliminada correctamente') }
    catch (err) { toast.error(`Error al eliminar cita: ${err.message}`) }
  }

  const deletePaciente = async (id) => {
    const ok = await confirm('¿Deseas eliminar este paciente?')
    if (!ok) return
    try { await pacienteService.quitar(id); await load(); toast.success('Paciente eliminado correctamente') }
    catch (err) { toast.error(`Error al eliminar paciente: ${err.message}`) }
  }

  const verDetalleCita = async (id) => {
    try {
      const data = await citaService.detalle(id)
      setDetalleCita(data)
    } catch {
      toast.error('Error al cargar detalle de cita')
    }
  }

  const onSaved = (msg) => async () => { await load(); toast.success(msg) }

  const cambiarEstado = async (cita, nuevoEstado) => {
    try {
      await citaService.grabar({ ...cita, estado: nuevoEstado })
      await load()
      toast.success(`Cita marcada como ${nuevoEstado}`)
    } catch (err) {
      toast.error(`Error al cambiar estado: ${err.message}`)
    }
  }

  const atenderCita = async (d) => {
    try { await citaService.grabar({ ...d.cita, estado: 'ATENDIDA' }) } catch { /* continúa igual */ }
    navigate(`/atencion?citaId=${d.cita.id}&medicoId=${d.medico?.id || ''}&paciente=${encodeURIComponent(d.paciente?.nombre || '')}`)
  }

  return (
    <div>
      <div className="page-header">
        <h1>📋 Gestión de Citas</h1>
        <p>Administra pacientes y citas médicas</p>
      </div>

      <div className="card">
        <div className="flex-between mb-2">
          <div className="tabs" style={{ flex: 1, maxWidth: 360 }}>
            {TABS.map((t, i) => (
              <button key={i} className={`tab ${tab === i ? 'active' : ''}`} onClick={() => { setTab(i); setSearch('') }}>{t}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {tab === 0 && (
              <button className="btn btn-secondary" onClick={() => setDetalleCita('tabla')}>📊 Ver Detalle</button>
            )}
            <button className="btn btn-primary" onClick={() => setModal(tab)}>+ Nuevo</button>
          </div>
        </div>

        {tab === 0 && (
          <div className="estado-chips">
            {ESTADOS.map(e => (
              <button key={e} className={`chip ${filtroEstado === e ? 'chip-active' : ''} ${e !== 'TODAS' ? `chip-${e.toLowerCase()}` : ''}`}
                onClick={() => setFiltroEstado(e)}>
                {e === 'TODAS' ? 'Todas' : e}
              </button>
            ))}
          </div>
        )}

        <div className="table-toolbar">
          <input className="search-input" type="text" placeholder="🔍 Buscar paciente, fecha, estado..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {loading ? (
          <div className="loading-state"><div className="spinner"></div>Cargando...</div>
        ) : tab === 0 ? (() => {
          const rows = citas.filter(d =>
            (filtroEstado === 'TODAS' || d.cita?.estado === filtroEstado) &&
            (String(d.cita.id).includes(q) ||
            (d.paciente?.nombre?.toLowerCase() || '').includes(q) ||
            (d.cita?.estado?.toLowerCase() || '').includes(q) ||
            (d.horario?.fecha || '').includes(q))
          )
          return (
            <>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>ID</th><th>Paciente</th><th>Horario</th><th>Fecha</th><th>Precio</th><th>Estado</th><th>Acciones</th></tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr><td colSpan={7} className="empty-state">{search || filtroEstado !== 'TODAS' ? 'Sin resultados' : 'No hay citas registradas'}</td></tr>
                    ) : rows.map(d => (
                      <tr key={d.cita.id}>
                        <td><strong>#{d.cita.id}</strong></td>
                        <td>
                          <div style={{ fontWeight: 600 }}>👤 {d.paciente?.nombre}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>DNI: {d.paciente?.dni}</div>
                        </td>
                        <td style={{ fontSize: '0.82rem' }}>
                          📅 {d.horario?.fecha}<br />
                          🏥 Cons. {d.horario?.consultorio}<br />
                          ⏰ {d.periodo?.horaInicio} - {d.periodo?.horaFin}
                        </td>
                        <td>{d.cita.fecha}</td>
                        <td><strong>S/. {Number(d.cita.precio).toFixed(2)}</strong></td>
                        <td><span className={`badge ${ESTADO_COLORS[d.cita.estado]}`}>{d.cita.estado}</span></td>
                        <td>
                          <div className="action-btns" style={{ flexWrap: 'wrap', gap: '4px' }}>
                            <button className="btn btn-info btn-sm" title="Ver detalle" onClick={() => verDetalleCita(d.cita.id)}>👁️</button>
                            {(d.cita.estado === 'PROGRAMADA' || d.cita.estado === 'PENDIENTE') && (
                              <>
                                <button className="btn btn-success btn-sm" title="Atender esta cita" onClick={() => atenderCita(d)}>
                                  🩺 Atender
                                </button>
                                <button className="btn btn-sm" style={{ background: '#6b7280', color: 'white' }}
                                  title="Cancelar cita" onClick={() => cambiarEstado(d.cita, 'CANCELADA')}>
                                  ✗ Cancelar
                                </button>
                              </>
                            )}
                            {d.cita.estado === 'CANCELADA' && (
                              <button className="btn btn-sm btn-ghost" onClick={() => cambiarEstado(d.cita, 'PROGRAMADA')}>
                                ↺ Reactivar
                              </button>
                            )}
                            {d.cita.estado === 'ATENDIDA' && (
                              <button className="btn btn-sm" style={{ background: '#7c3aed', color: 'white' }}
                                onClick={() => navigate(`/receta?medicoId=${d.medico?.id || ''}`)}>
                                💊 Receta
                              </button>
                            )}
                            <button className="btn btn-danger btn-sm" onClick={() => deleteCita(d.cita.id)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="table-count">{rows.length} de {citas.length} cita{citas.length !== 1 ? 's' : ''}</div>
            </>
          )
        })() : (() => {
          const rows = pacientes.filter(p =>
            String(p.id).includes(q) ||
            (p.nombre?.toLowerCase() || '').includes(q) ||
            (p.dni || '').includes(q) ||
            (p.telefono || '').includes(q)
          )
          return (
            <>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>ID</th><th>Nombre</th><th>DNI</th><th>Teléfono</th><th>Acciones</th></tr></thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr><td colSpan={5} className="empty-state">{search ? 'Sin resultados' : 'No hay pacientes registrados'}</td></tr>
                    ) : rows.map(p => (
                      <tr key={p.id}>
                        <td><strong>#{p.id}</strong></td>
                        <td>👤 {p.nombre}</td>
                        <td>{p.dni}</td>
                        <td>{p.telefono}</td>
                        <td><button className="btn btn-danger btn-sm" onClick={() => deletePaciente(p.id)}>🗑️ Eliminar</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="table-count">{rows.length} paciente{rows.length !== 1 ? 's' : ''}</div>
            </>
          )
        })()}
      </div>

      {modal === 0 && (
        <CitaForm pacientes={pacientes} horarios={horarios} onClose={() => setModal(null)} onSaved={onSaved('Cita guardada correctamente')} onError={toast.error} />
      )}
      {modal === 1 && (
        <PacienteForm onClose={() => setModal(null)} onSaved={onSaved('Paciente guardado correctamente')} onError={toast.error} />
      )}

      {detalleCita === 'tabla' && (
        <TablaDetalleModal citas={citas} onVerDetalle={verDetalleCita} onClose={() => setDetalleCita(null)} />
      )}
      {detalleCita && detalleCita !== 'tabla' && (
        <DetalleCitaModal detalle={detalleCita} onClose={() => setDetalleCita(null)} onVolver={() => setDetalleCita('tabla')} />
      )}

      <ConfirmModal {...confirmState} onConfirm={handleConfirm} onCancel={handleCancel} />
      <ToastContainer toasts={toasts} />
    </div>
  )
}

// ============================================================
// TABLA DETALLE COMPLETO
// ============================================================
function TablaDetalleModal({ citas, onVerDetalle, onClose }) {
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: '95vw', width: '100%', maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header">
          <h2>🔍 Detalle de todas las Citas</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {citas.length === 0 ? (
          <p className="empty-state">No hay citas registradas</p>
        ) : (
          <div style={{ overflowX: 'auto', overflowY: 'auto', flex: 1 }}>
            <table style={{ minWidth: '900px', width: '100%' }}>
              <thead>
                <tr>
                  <th>ID</th><th>👤 Paciente</th><th>DNI</th><th>📞 Teléfono</th>
                  <th>🩺 Médico</th><th>Especialidad</th><th>📅 F. Horario</th>
                  <th>🏥 Cons.</th><th>⏰ Hora</th><th>📆 F. Cita</th>
                  <th>💰 Precio</th><th>Estado</th><th></th>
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
                      <button className="btn btn-info btn-sm" onClick={() => onVerDetalle(d.cita.id)} title="Ver detalle">👁️</button>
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

// ============================================================
// DETALLE INDIVIDUAL
// ============================================================
function DetalleCitaModal({ detalle, onClose, onVolver }) {
  const { cita, paciente, horario, medico, periodo } = detalle
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h2>🔍 Detalle de Cita #{cita?.id}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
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
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onVolver}>← Volver</button>
          <button className="btn btn-ghost" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// CITA FORM
// ============================================================
function CitaForm({ pacientes, horarios, onClose, onSaved, onError }) {
  const [form, setForm]     = useState({ pacienteId: '', horarioId: '', fecha: '', precio: '', estado: 'PROGRAMADA' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors(er => ({ ...er, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.pacienteId)          e.pacienteId = 'Selecciona un paciente'
    if (!form.horarioId)           e.horarioId  = 'Selecciona un horario'
    if (!form.fecha)               e.fecha      = 'La fecha es requerida'
    if (!form.precio || form.precio <= 0) e.precio = 'Ingresa un precio válido'
    return e
  }

  const submit = async () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    setSaving(true)
    try {
      await citaService.grabar({
        ...form,
        pacienteId: Number(form.pacienteId),
        horarioId:  Number(form.horarioId),
        precio:     parseFloat(form.precio),
      })
      await onSaved()
      onClose()
    } catch {
      onError('Error al guardar cita')
    }
    setSaving(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📋 Nueva Cita</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <div className={`form-group ${errors.pacienteId ? 'has-error' : ''}`}>
            <label>Paciente</label>
            <select value={form.pacienteId} onChange={set('pacienteId')}>
              <option value="">Seleccionar paciente...</option>
              {pacientes.map(p => <option key={p.id} value={p.id}>{p.nombre} — {p.dni}</option>)}
            </select>
            {errors.pacienteId && <span className="field-error">{errors.pacienteId}</span>}
          </div>
          <div className={`form-group ${errors.horarioId ? 'has-error' : ''}`}>
            <label>Horario</label>
            <select value={form.horarioId} onChange={set('horarioId')}>
              <option value="">Seleccionar horario...</option>
              {horarios.map(h => <option key={h.id} value={h.id}>{h.fecha} — Cons. {h.consultorio}</option>)}
            </select>
            {errors.horarioId && <span className="field-error">{errors.horarioId}</span>}
          </div>
          <div className={`form-group ${errors.fecha ? 'has-error' : ''}`}>
            <label>Fecha</label>
            <input type="date" value={form.fecha} onChange={set('fecha')} />
            {errors.fecha && <span className="field-error">{errors.fecha}</span>}
          </div>
          <div className={`form-group ${errors.precio ? 'has-error' : ''}`}>
            <label>Precio (S/.)</label>
            <input type="number" placeholder="0.00" step="0.01" value={form.precio} onChange={set('precio')} />
            {errors.precio && <span className="field-error">{errors.precio}</span>}
          </div>
          <div className="form-group" style={{ gridColumn: '1/-1' }}>
            <label>Estado</label>
            <select value={form.estado} onChange={set('estado')}>
              <option value="PROGRAMADA">Programada</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="ATENDIDA">Atendida</option>
              <option value="CANCELADA">Cancelada</option>
            </select>
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={submit} disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// PACIENTE FORM
// ============================================================
function PacienteForm({ onClose, onSaved, onError }) {
  const [form, setForm]     = useState({ nombre: '', dni: '', telefono: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors(er => ({ ...er, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.nombre.trim())                  e.nombre = 'El nombre es requerido'
    if (!form.dni.trim())                     e.dni    = 'El DNI es requerido'
    if (form.dni && !/^\d{8}$/.test(form.dni)) e.dni  = 'El DNI debe tener 8 dígitos'
    return e
  }

  const submit = async () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    setSaving(true)
    try {
      await pacienteService.grabar(form)
      await onSaved()
      onClose()
    } catch {
      onError('Error al guardar paciente')
    }
    setSaving(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>👤 Nuevo Paciente</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <div className={`form-group ${errors.nombre ? 'has-error' : ''}`} style={{ gridColumn: '1/-1' }}>
            <label>Nombre</label>
            <input type="text" placeholder="Nombre completo" value={form.nombre} onChange={set('nombre')} />
            {errors.nombre && <span className="field-error">{errors.nombre}</span>}
          </div>
          <div className={`form-group ${errors.dni ? 'has-error' : ''}`}>
            <label>DNI</label>
            <input type="text" placeholder="12345678" maxLength={8} value={form.dni} onChange={set('dni')} />
            {errors.dni && <span className="field-error">{errors.dni}</span>}
          </div>
          <div className="form-group">
            <label>Teléfono</label>
            <input type="text" placeholder="999 999 999" value={form.telefono} onChange={set('telefono')} />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={submit} disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// ESTILOS INLINE
// ============================================================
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
    estado === 'ATENDIDA'   ? '#dcfce7' :
    estado === 'CANCELADA'  ? '#fee2e2' :
    estado === 'PROGRAMADA' ? '#dbeafe' : '#fef9c3',
  color:
    estado === 'ATENDIDA'   ? '#166534' :
    estado === 'CANCELADA'  ? '#991b1b' :
    estado === 'PROGRAMADA' ? '#1e40af' : '#854d0e',
})
