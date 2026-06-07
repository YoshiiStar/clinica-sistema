import { useEffect, useState } from 'react'
import {
  horarioService, periodoService, medicoService, carritoService
} from '../services/api.js'

const TABS = ['Horarios', 'Períodos', 'Médicos', 'Carrito Período']

export default function Horario() {

  const [tab, setTab] = useState(0)
  const [horarios, setHorarios] = useState([])
  const [periodos, setPeriodos] = useState([])
  const [medicos, setMedicos] = useState([])
  const [carrito, setCarrito] = useState([])
  const [detalleHorario, setDetalleHorario] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null) // 0|1|2|3|null

  const load = async () => {
    setLoading(true)
    setError('')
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
      setError('Error al cargar datos. Verifica que los servicios estén activos.')
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  // ================= DETALLE =================
  const verDetalleTodos = async () => {
    try {
      setModal(null) // 🔥 evita choque con modal de +Nuevo
      const data = await carritoService.detalleTodos()
      setDetalleHorario(data)
    } catch {
      setError('Error al cargar detalle')
    }
  }

  // ================= DELETE =================
  const deleteHorario = async (id) => {
    if (!confirm('¿Eliminar horario?')) return
    try { await horarioService.quitar(id); await load() }
    catch { setError('Error al eliminar') }
  }

  const deletePeriodo = async (id) => {
    if (!confirm('¿Eliminar período?')) return
    try { await periodoService.quitar(id); await load() }
    catch { setError('Error al eliminar') }
  }

  const deleteMedico = async (id) => {
    if (!confirm('¿Eliminar médico?')) return
    try { await medicoService.quitar(id); await load() }
    catch { setError('Error al eliminar') }
  }

  const deleteCarrito = async (id) => {
    if (!confirm('¿Eliminar del carrito?')) return
    try { await carritoService.quitar(id); await load() }
    catch { setError('Error al eliminar') }
  }

  // ================= FORMS (para + Nuevo) =================
  const HorarioForm = () => {
    const [form, setForm] = useState({ fecha: '', consultorio: '', medicoId: '' })
    const [saving, setSaving] = useState(false)
    const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

    const submit = async () => {
      setSaving(true)
      try {
        await horarioService.grabar({ ...form, medicoId: Number(form.medicoId) })
        await load()
        setModal(null)
      } catch {
        setError('Error al guardar horario')
      }
      setSaving(false)
    }

    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>📅 Nuevo Horario</h2>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Fecha</label>
              <input type="date" value={form.fecha} onChange={set('fecha')} />
            </div>

            <div className="form-group">
              <label>Consultorio</label>
              <input type="text" placeholder="ej. 112" value={form.consultorio} onChange={set('consultorio')} />
            </div>

            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Médico</label>
              <select value={form.medicoId} onChange={set('medicoId')}>
                <option value="">Seleccionar médico...</option>
                {medicos.map(m => (
                  <option key={m.id} value={m.id}>{m.nombre} — {m.especialidad}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const PeriodoForm = () => {
    const [form, setForm] = useState({ horaInicio: '', horaFin: '' })
    const [saving, setSaving] = useState(false)
    const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

    const submit = async () => {
      setSaving(true)
      try {
        await periodoService.grabar(form)
        await load()
        setModal(null)
      } catch {
        setError('Error al guardar período')
      }
      setSaving(false)
    }

    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>⏰ Nuevo Período</h2>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Hora Inicio</label>
              <input type="time" value={form.horaInicio} onChange={set('horaInicio')} />
            </div>
            <div className="form-group">
              <label>Hora Fin</label>
              <input type="time" value={form.horaFin} onChange={set('horaFin')} />
            </div>
          </div>

          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const MedicoForm = () => {
    const [form, setForm] = useState({ nombre: '', especialidad: '', telefono: '', direccion: '' })
    const [saving, setSaving] = useState(false)
    const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

    const submit = async () => {
      setSaving(true)
      try {
        await medicoService.grabar(form)
        await load()
        setModal(null)
      } catch {
        setError('Error al guardar médico')
      }
      setSaving(false)
    }

    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>👨‍⚕️ Nuevo Médico</h2>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
          </div>

          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Nombre</label>
              <input type="text" placeholder="Dr. ..." value={form.nombre} onChange={set('nombre')} />
            </div>

            <div className="form-group">
              <label>Especialidad</label>
              <input type="text" value={form.especialidad} onChange={set('especialidad')} />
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
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const CarritoForm = () => {
    const [form, setForm] = useState({ idHorario: '', idPeriodo: '', fecha: '', estado: 'true' })
    const [saving, setSaving] = useState(false)
    const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

    const submit = async () => {
      setSaving(true)
      try {
        await carritoService.agregar({
          ...form,
          idHorario: Number(form.idHorario),
          idPeriodo: Number(form.idPeriodo),
          estado: form.estado === 'true',
        })
        await load()
        setModal(null)
      } catch {
        setError('Error al agregar carrito')
      }
      setSaving(false)
    }

    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>🛒 Agregar Carrito Período</h2>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Horario</label>
              <select value={form.idHorario} onChange={set('idHorario')}>
                <option value="">Seleccionar...</option>
                {horarios.map(h => (
                  <option key={h.id} value={h.id}>
                    #{h.id} — {h.fecha} — Cons. {h.consultorio}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Período</label>
              <select value={form.idPeriodo} onChange={set('idPeriodo')}>
                <option value="">Seleccionar...</option>
                {periodos.map(p => (
                  <option key={p.id} value={p.id}>
                    #{p.id} — {p.horaInicio} - {p.horaFin}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Fecha</label>
              <input type="date" value={form.fecha} onChange={set('fecha')} />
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
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} disabled={saving}>
              {saving ? 'Guardando...' : 'Agregar'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>

      <div className="page-header">
        <h1>📅 Gestión de Horarios</h1>
        <p>Administra médicos, períodos, horarios de consultorio y disponibilidad</p>
      </div>

      {error &&
        <div className="alert alert-error">
          {error}
          <button onClick={() => setError('')} style={{ marginLeft: '1rem', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>✕</button>
        </div>
      }

      <div className="card">
        <div className="flex-between mb-2">

          <div className="tabs" style={{ flex: 1, maxWidth: 500 }}>
            {TABS.map((t, i) => (
              <button
                key={i}
                className={`tab ${tab === i ? 'active' : ''}`}
                onClick={() => setTab(i)}
              >
                {t}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {tab === 0 && (
              <button className="btn btn-ghost" onClick={verDetalleTodos}>
                📊 Ver Detalle
              </button>
            )}

            <button
              className="btn btn-primary"
              onClick={() => {
                setDetalleHorario(null) // 🔥 evita choque con modal detalle
                setModal(tab)
              }}
            >
              + Nuevo
            </button>
          </div>

        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            Cargando...
          </div>
        ) : (
          <>
            {/* HORARIOS */}
            {tab === 0 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Fecha</th>
                      <th>Consultorio</th>
                      <th>Médico ID</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {horarios.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="empty-state">No hay horarios registrados</td>
                      </tr>
                    ) : horarios.map(h => (
                      <tr key={h.id}>
                        <td><strong>#{h.id}</strong></td>
                        <td>{h.fecha}</td>
                        <td><span className="badge badge-info">Cons. {h.consultorio}</span></td>
                        <td>Médico #{h.medicoId}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteHorario(h.id)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* PERÍODOS */}
            {tab === 1 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Hora Inicio</th>
                      <th>Hora Fin</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {periodos.map(p => (
                      <tr key={p.id}>
                        <td><strong>#{p.id}</strong></td>
                        <td>{p.horaInicio}</td>
                        <td>{p.horaFin}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => deletePeriodo(p.id)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* MÉDICOS */}
            {tab === 2 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Especialidad</th>
                      <th>Teléfono</th>
                      <th>Dirección</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {medicos.map(m => (
                      <tr key={m.id}>
                        <td><strong>#{m.id}</strong></td>
                        <td>{m.nombre}</td>
                        <td>{m.especialidad}</td>
                        <td>{m.telefono}</td>
                        <td>{m.direccion}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteMedico(m.id)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* CARRITO */}
            {tab === 3 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Horario ID</th>
                      <th>Período ID</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {carrito.map(c => (
                      <tr key={c.id}>
                        <td><strong>#{c.id}</strong></td>
                        <td>#{c.idHorario}</td>
                        <td>#{c.idPeriodo}</td>
                        <td>{c.fecha}</td>
                        <td>{c.estado ? 'Disponible' : 'No disponible'}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteCarrito(c.id)}>🗑️</button>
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

      {/* ✅ MODALES DE + NUEVO */}
      {modal === 0 && <HorarioForm />}
      {modal === 1 && <PeriodoForm />}
      {modal === 2 && <MedicoForm />}
      {modal === 3 && <CarritoForm />}

      {/* ✅ MODAL DETALLE (TABLA COMO TU IMAGEN) */}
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
                  <tr>
                    <th>HORARIO</th>
                    <th>FECHA</th>
                    <th>CONSULTORIO</th>
                    <th>MÉDICO</th>
                    <th>HORA INICIO</th>
                    <th>HORA FIN</th>
                    <th>ESTADO</th>
                  </tr>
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
                        <td>{p.estado ? 'Disponible' : 'No disponible'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}