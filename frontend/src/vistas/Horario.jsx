import { useEffect, useState } from 'react'
import {
  horarioService, periodoService, medicoService, carritoService
} from '../services/api.js'
import { useToast }   from '../hooks/useToast.js'
import { useConfirm } from '../hooks/useConfirm.js'
import ToastContainer from '../components/Toast.jsx'
import ConfirmModal   from '../components/ConfirmModal.jsx'

const TABS = ['Horarios', 'Períodos', 'Médicos', 'Carrito Período']

// ============================================================
// FORM COMPONENTS (fuera del padre para evitar remount)
// ============================================================

function HorarioForm({ medicos, onSave, onClose, onError }) {
  const [form, setForm]     = useState({ fecha: '', consultorio: '', medicoId: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors(er => ({ ...er, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.fecha)              e.fecha      = 'La fecha es requerida'
    if (!form.consultorio.trim()) e.consultorio = 'El consultorio es requerido'
    if (!form.medicoId)           e.medicoId   = 'Selecciona un médico'
    return e
  }

  const submit = async () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    setSaving(true)
    try {
      await horarioService.grabar({ ...form, medicoId: Number(form.medicoId) })
      await onSave()
      onClose()
    } catch {
      onError('Error al guardar horario')
    }
    setSaving(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📅 Nuevo Horario</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <div className={`form-group ${errors.fecha ? 'has-error' : ''}`}>
            <label>Fecha</label>
            <input type="date" value={form.fecha} onChange={set('fecha')} />
            {errors.fecha && <span className="field-error">{errors.fecha}</span>}
          </div>
          <div className={`form-group ${errors.consultorio ? 'has-error' : ''}`}>
            <label>Consultorio</label>
            <input type="text" placeholder="ej. 112" value={form.consultorio} onChange={set('consultorio')} />
            {errors.consultorio && <span className="field-error">{errors.consultorio}</span>}
          </div>
          <div className={`form-group ${errors.medicoId ? 'has-error' : ''}`} style={{ gridColumn: '1/-1' }}>
            <label>Médico</label>
            <select value={form.medicoId} onChange={set('medicoId')}>
              <option value="">Seleccionar médico...</option>
              {medicos.map(m => (
                <option key={m.id} value={m.id}>{m.nombre} — {m.especialidad}</option>
              ))}
            </select>
            {errors.medicoId && <span className="field-error">{errors.medicoId}</span>}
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

function PeriodoForm({ onSave, onClose, onError }) {
  const [form, setForm]     = useState({ horaInicio: '', horaFin: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors(er => ({ ...er, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.horaInicio) e.horaInicio = 'La hora de inicio es requerida'
    if (!form.horaFin)    e.horaFin    = 'La hora de fin es requerida'
    return e
  }

  const submit = async () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    setSaving(true)
    try {
      await periodoService.grabar(form)
      await onSave()
      onClose()
    } catch {
      onError('Error al guardar período')
    }
    setSaving(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⏰ Nuevo Período</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <div className={`form-group ${errors.horaInicio ? 'has-error' : ''}`}>
            <label>Hora Inicio</label>
            <input type="time" value={form.horaInicio} onChange={set('horaInicio')} />
            {errors.horaInicio && <span className="field-error">{errors.horaInicio}</span>}
          </div>
          <div className={`form-group ${errors.horaFin ? 'has-error' : ''}`}>
            <label>Hora Fin</label>
            <input type="time" value={form.horaFin} onChange={set('horaFin')} />
            {errors.horaFin && <span className="field-error">{errors.horaFin}</span>}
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

function MedicoForm({ onSave, onClose, onError }) {
  const [form, setForm]     = useState({ nombre: '', especialidad: '', telefono: '', direccion: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors(er => ({ ...er, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.nombre.trim())       e.nombre       = 'El nombre es requerido'
    if (!form.especialidad.trim()) e.especialidad = 'La especialidad es requerida'
    return e
  }

  const submit = async () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    setSaving(true)
    try {
      await medicoService.grabar(form)
      await onSave()
      onClose()
    } catch (err) {
      onError(`Error al guardar médico: ${err.message}`)
    }
    setSaving(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>👨‍⚕️ Nuevo Médico</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <div className={`form-group ${errors.nombre ? 'has-error' : ''}`} style={{ gridColumn: '1/-1' }}>
            <label>Nombre</label>
            <input type="text" placeholder="Dr. ..." value={form.nombre} onChange={set('nombre')} />
            {errors.nombre && <span className="field-error">{errors.nombre}</span>}
          </div>
          <div className={`form-group ${errors.especialidad ? 'has-error' : ''}`}>
            <label>Especialidad</label>
            <input type="text" value={form.especialidad} onChange={set('especialidad')} />
            {errors.especialidad && <span className="field-error">{errors.especialidad}</span>}
          </div>
          <div className="form-group">
            <label>Teléfono</label>
            <input type="text" value={form.telefono} onChange={set('telefono')} />
          </div>
          <div className="form-group" style={{ gridColumn: '1/-1' }}>
            <label>Dirección</label>
            <input type="text" value={form.direccion} onChange={set('direccion')} />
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

function CarritoForm({ horarios, periodos, onSave, onClose, onError }) {
  const [form, setForm]     = useState({ idHorario: '', idPeriodo: '', fecha: '', estado: 'true' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors(er => ({ ...er, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.idHorario) e.idHorario = 'Selecciona un horario'
    if (!form.idPeriodo) e.idPeriodo = 'Selecciona un período'
    if (!form.fecha)     e.fecha     = 'La fecha es requerida'
    return e
  }

  const submit = async () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    setSaving(true)
    try {
      await carritoService.agregar({
        ...form,
        idHorario: Number(form.idHorario),
        idPeriodo: Number(form.idPeriodo),
        estado: form.estado === 'true',
      })
      await onSave()
      onClose()
    } catch {
      onError('Error al agregar al carrito')
    }
    setSaving(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🛒 Agregar Carrito Período</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <div className={`form-group ${errors.idHorario ? 'has-error' : ''}`}>
            <label>Horario</label>
            <select value={form.idHorario} onChange={set('idHorario')}>
              <option value="">Seleccionar...</option>
              {horarios.map(h => (
                <option key={h.id} value={h.id}>#{h.id} — {h.fecha} — Cons. {h.consultorio}</option>
              ))}
            </select>
            {errors.idHorario && <span className="field-error">{errors.idHorario}</span>}
          </div>
          <div className={`form-group ${errors.idPeriodo ? 'has-error' : ''}`}>
            <label>Período</label>
            <select value={form.idPeriodo} onChange={set('idPeriodo')}>
              <option value="">Seleccionar...</option>
              {periodos.map(p => (
                <option key={p.id} value={p.id}>#{p.id} — {p.horaInicio} - {p.horaFin}</option>
              ))}
            </select>
            {errors.idPeriodo && <span className="field-error">{errors.idPeriodo}</span>}
          </div>
          <div className={`form-group ${errors.fecha ? 'has-error' : ''}`}>
            <label>Fecha</label>
            <input type="date" value={form.fecha} onChange={set('fecha')} />
            {errors.fecha && <span className="field-error">{errors.fecha}</span>}
          </div>
          <div className="form-group">
            <label>Estado</label>
            <select value={form.estado} onChange={set('estado')}>
              <option value="true">Disponible</option>
              <option value="false">No disponible</option>
            </select>
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={submit} disabled={saving}>
            {saving ? 'Guardando...' : 'Agregar'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function Horario() {
  const [tab, setTab]                   = useState(0)
  const [horarios, setHorarios]         = useState([])
  const [periodos, setPeriodos]         = useState([])
  const [medicos, setMedicos]           = useState([])
  const [carrito, setCarrito]           = useState([])
  const [detalleHorario, setDetalleHorario] = useState(null)
  const [loading, setLoading]           = useState(false)
  const [modal, setModal]               = useState(null)
  const [search, setSearch]             = useState('')

  const { toasts, toast }                             = useToast()
  const { confirm, confirmState, handleConfirm, handleCancel } = useConfirm()

  const q = search.toLowerCase()

  const load = async () => {
    setLoading(true)
    try {
      const [h, p, m, c] = await Promise.allSettled([
        horarioService.listar(),
        periodoService.listar(),
        medicoService.listar(),
        carritoService.listar(),
      ])
      if (h.status === 'fulfilled') setHorarios(h.value || [])
      if (p.status === 'fulfilled') setPeriodos(p.value || [])
      if (m.status === 'fulfilled') setMedicos(m.value || [])
      if (c.status === 'fulfilled') setCarrito(c.value || [])
    } catch {
      toast.error('Error al cargar datos. Verifica que los servicios estén activos.')
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const verDetalleTodos = async () => {
    try {
      setModal(null)
      const data = await carritoService.detalleTodos()
      setDetalleHorario(data)
    } catch {
      toast.error('Error al cargar detalle')
    }
  }

  const deleteHorario = async (id) => {
    const ok = await confirm('¿Deseas eliminar este horario? Esta acción no se puede deshacer.')
    if (!ok) return
    try { await horarioService.quitar(id); await load(); toast.success('Horario eliminado correctamente') }
    catch (err) { toast.error(`Error al eliminar horario: ${err.message}`) }
  }

  const deletePeriodo = async (id) => {
    const ok = await confirm('¿Deseas eliminar este período?')
    if (!ok) return
    try { await periodoService.quitar(id); await load(); toast.success('Período eliminado correctamente') }
    catch (err) { toast.error(`Error al eliminar período: ${err.message}`) }
  }

  const deleteMedico = async (id) => {
    const ok = await confirm('¿Deseas eliminar este médico?')
    if (!ok) return
    try { await medicoService.quitar(id); await load(); toast.success('Médico eliminado correctamente') }
    catch (err) { toast.error(`Error al eliminar médico: ${err.message}`) }
  }

  const deleteCarrito = async (id) => {
    const ok = await confirm('¿Deseas eliminar este registro del carrito?')
    if (!ok) return
    try { await carritoService.quitar(id); await load(); toast.success('Registro eliminado correctamente') }
    catch (err) { toast.error(`Error al eliminar: ${err.message}`) }
  }

  const onSaved = (msg) => async () => { await load(); toast.success(msg) }
  const closeModal = () => setModal(null)

  return (
    <div>
      <div className="page-header">
        <h1>📅 Gestión de Horarios</h1>
        <p>Administra médicos, períodos, horarios de consultorio y disponibilidad</p>
      </div>

      <div className="card">
        <div className="flex-between mb-2">
          <div className="tabs" style={{ flex: 1, maxWidth: 500 }}>
            {TABS.map((t, i) => (
              <button key={i} className={`tab ${tab === i ? 'active' : ''}`} onClick={() => { setTab(i); setSearch('') }}>{t}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {tab === 0 && <button className="btn btn-ghost" onClick={verDetalleTodos}>📊 Ver Detalle</button>}
            <button className="btn btn-primary" onClick={() => { setDetalleHorario(null); setModal(tab) }}>+ Nuevo</button>
          </div>
        </div>

        <div className="table-toolbar">
          <input
            className="search-input"
            type="text"
            placeholder="🔍 Buscar..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="loading-state"><div className="spinner"></div>Cargando...</div>
        ) : (
          <>
            {tab === 0 && (() => {
              const rows = horarios.filter(h =>
                String(h.id).includes(q) || String(h.fecha).toLowerCase().includes(q) ||
                String(h.consultorio).toLowerCase().includes(q)
              )
              return (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>ID</th><th>Fecha</th><th>Consultorio</th><th>Médico ID</th><th>Acciones</th></tr></thead>
                    <tbody>
                      {rows.length === 0 ? (
                        <tr><td colSpan={5} className="empty-state">{search ? 'Sin resultados para tu búsqueda' : 'No hay horarios registrados'}</td></tr>
                      ) : rows.map(h => (
                        <tr key={h.id}>
                          <td><strong>#{h.id}</strong></td>
                          <td>{h.fecha}</td>
                          <td><span className="badge badge-info">Cons. {h.consultorio}</span></td>
                          <td>Médico #{h.medicoId}</td>
                          <td><button className="btn btn-danger btn-sm" onClick={() => deleteHorario(h.id)}>🗑️ Eliminar</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="table-count">{rows.length} registro{rows.length !== 1 ? 's' : ''}</div>
                </div>
              )
            })()}

            {tab === 1 && (() => {
              const rows = periodos.filter(p =>
                String(p.id).includes(q) || String(p.horaInicio).includes(q) || String(p.horaFin).includes(q)
              )
              return (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>ID</th><th>Hora Inicio</th><th>Hora Fin</th><th>Acciones</th></tr></thead>
                    <tbody>
                      {rows.length === 0 ? (
                        <tr><td colSpan={4} className="empty-state">{search ? 'Sin resultados' : 'No hay períodos registrados'}</td></tr>
                      ) : rows.map(p => (
                        <tr key={p.id}>
                          <td><strong>#{p.id}</strong></td>
                          <td>{p.horaInicio}</td>
                          <td>{p.horaFin}</td>
                          <td><button className="btn btn-danger btn-sm" onClick={() => deletePeriodo(p.id)}>🗑️ Eliminar</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="table-count">{rows.length} registro{rows.length !== 1 ? 's' : ''}</div>
                </div>
              )
            })()}

            {tab === 2 && (() => {
              const rows = medicos.filter(m =>
                String(m.id).includes(q) || m.nombre?.toLowerCase().includes(q) ||
                m.especialidad?.toLowerCase().includes(q) || m.telefono?.toLowerCase().includes(q)
              )
              return (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>ID</th><th>Nombre</th><th>Especialidad</th><th>Teléfono</th><th>Dirección</th><th>Acciones</th></tr></thead>
                    <tbody>
                      {rows.length === 0 ? (
                        <tr><td colSpan={6} className="empty-state">{search ? 'Sin resultados' : 'No hay médicos registrados'}</td></tr>
                      ) : rows.map(m => (
                        <tr key={m.id}>
                          <td><strong>#{m.id}</strong></td>
                          <td>{m.nombre}</td>
                          <td><span className="badge badge-info">{m.especialidad}</span></td>
                          <td>{m.telefono}</td>
                          <td>{m.direccion}</td>
                          <td><button className="btn btn-danger btn-sm" onClick={() => deleteMedico(m.id)}>🗑️ Eliminar</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="table-count">{rows.length} registro{rows.length !== 1 ? 's' : ''}</div>
                </div>
              )
            })()}

            {tab === 3 && (() => {
              const rows = carrito.filter(c =>
                String(c.id).includes(q) || String(c.fecha).includes(q)
              )
              return (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>ID</th><th>Horario ID</th><th>Período ID</th><th>Fecha</th><th>Estado</th><th>Acciones</th></tr></thead>
                    <tbody>
                      {rows.length === 0 ? (
                        <tr><td colSpan={6} className="empty-state">{search ? 'Sin resultados' : 'No hay registros en el carrito'}</td></tr>
                      ) : rows.map(c => (
                        <tr key={c.id}>
                          <td><strong>#{c.id}</strong></td>
                          <td>#{c.idHorario}</td>
                          <td>#{c.idPeriodo}</td>
                          <td>{c.fecha}</td>
                          <td><span className={`badge ${c.estado ? 'badge-success' : 'badge-danger'}`}>{c.estado ? 'Disponible' : 'No disponible'}</span></td>
                          <td><button className="btn btn-danger btn-sm" onClick={() => deleteCarrito(c.id)}>🗑️ Eliminar</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="table-count">{rows.length} registro{rows.length !== 1 ? 's' : ''}</div>
                </div>
              )
            })()}
          </>
        )}
      </div>

      {modal === 0 && <HorarioForm medicos={medicos} onSave={onSaved('Horario guardado correctamente')} onClose={closeModal} onError={toast.error} />}
      {modal === 1 && <PeriodoForm onSave={onSaved('Período guardado correctamente')} onClose={closeModal} onError={toast.error} />}
      {modal === 2 && <MedicoForm  onSave={onSaved('Médico guardado correctamente')} onClose={closeModal} onError={toast.error} />}
      {modal === 3 && <CarritoForm horarios={horarios} periodos={periodos} onSave={onSaved('Carrito actualizado')} onClose={closeModal} onError={toast.error} />}

      {detalleHorario && (
        <div className="modal-overlay" onClick={() => setDetalleHorario(null)}>
          <div className="modal" style={{ maxWidth: 1200 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📊 Detalle de Horarios</h2>
              <button className="modal-close" onClick={() => setDetalleHorario(null)}>✕</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>HORARIO</th><th>FECHA</th><th>CONSULTORIO</th><th>MÉDICO</th><th>HORA INICIO</th><th>HORA FIN</th><th>ESTADO</th></tr>
                </thead>
                <tbody>
                  {detalleHorario.map((d, i) =>
                    d.periodos?.map((p, j) => (
                      <tr key={`${i}-${j}`}>
                        <td>#{d.horario?.id}</td>
                        <td>{d.horario?.fecha}</td>
                        <td>{d.horario?.consultorio}</td>
                        <td>{d.medico?.nombre}</td>
                        <td>{p.horaInicio}</td>
                        <td>{p.horaFin}</td>
                        <td><span className={`badge ${p.estado ? 'badge-success' : 'badge-danger'}`}>{p.estado ? 'Disponible' : 'No disponible'}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal {...confirmState} onConfirm={handleConfirm} onCancel={handleCancel} />
      <ToastContainer toasts={toasts} />
    </div>
  )
}
