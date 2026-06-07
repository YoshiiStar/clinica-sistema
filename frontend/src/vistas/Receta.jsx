import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  recetaService, medicoService, medicamentoService, carritoMedService
} from '../services/api.js'
import { useToast }   from '../hooks/useToast.js'
import { useConfirm } from '../hooks/useConfirm.js'
import ToastContainer from '../components/Toast.jsx'
import ConfirmModal   from '../components/ConfirmModal.jsx'

const RECETA_INICIAL  = { medicoId: '', fecha: '', estado: 'ACTIVA', indicaciones: '' }
const CARRITO_INICIAL = { recetaId: '', medicamentoId: '', cantidad: '', dosis: '', duracion: '' }
const MED_INICIAL     = { nombre: '', presentacion: '', concentracion: '', precio: '' }

const TABS = [
  { key: 'recetas',      label: 'Recetas' },
  { key: 'medicamentos', label: 'Medicamentos' },
]

export default function Recetas() {
  const [searchParams] = useSearchParams()
  const urlMedicoId = searchParams.get('medicoId') || ''

  const [tab, setTab]               = useState('recetas')
  const [recetas, setRecetas]       = useState([])
  const [medicos, setMedicos]       = useState([])
  const [medicamentos, setMedicamentos] = useState([])
  const [detalle, setDetalle]       = useState(null)
  const [loading, setLoading]       = useState(false)
  const [saving, setSaving]         = useState(false)

  const [modalReceta, setModalReceta]           = useState(!!urlMedicoId)
  const [modalCarrito, setModalCarrito]         = useState(false)
  const [modalMedicamento, setModalMedicamento] = useState(false)

  const [recetaForm, setRecetaForm]   = useState({ ...RECETA_INICIAL, medicoId: urlMedicoId })
  const [carritoForm, setCarritoForm] = useState(CARRITO_INICIAL)
  const [medForm, setMedForm]         = useState(MED_INICIAL)

  const [recetaErrors, setRecetaErrors]   = useState({})
  const [carritoErrors, setCarritoErrors] = useState({})
  const [medErrors, setMedErrors]         = useState({})

  const { toasts, toast }                             = useToast()
  const { confirm, confirmState, handleConfirm, handleCancel } = useConfirm()

  const setR = (k) => (e) => {
    setRecetaForm(f => ({ ...f, [k]: e.target.value }))
    if (recetaErrors[k]) setRecetaErrors(er => ({ ...er, [k]: '' }))
  }
  const setC = (k) => (e) => {
    setCarritoForm(f => ({ ...f, [k]: e.target.value }))
    if (carritoErrors[k]) setCarritoErrors(er => ({ ...er, [k]: '' }))
  }
  const setM = (k) => (e) => {
    setMedForm(f => ({ ...f, [k]: e.target.value }))
    if (medErrors[k]) setMedErrors(er => ({ ...er, [k]: '' }))
  }

  const load = async () => {
    setLoading(true)
    try {
      const [r, m, meds] = await Promise.allSettled([
        recetaService.listar(),
        medicoService.listar(),
        medicamentoService.listar()
      ])
      if (r.status === 'fulfilled')    setRecetas(r.value || [])
      if (m.status === 'fulfilled')    setMedicos(m.value || [])
      if (meds.status === 'fulfilled') setMedicamentos(meds.value || [])
    } catch {
      toast.error('Error al cargar datos')
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  // ============ RECETA ============
  const guardarReceta = async () => {
    const e = {}
    if (!recetaForm.medicoId) e.medicoId = 'Selecciona un médico'
    if (!recetaForm.fecha)    e.fecha    = 'La fecha es requerida'
    if (Object.keys(e).length > 0) { setRecetaErrors(e); return }

    setSaving(true)
    try {
      await recetaService.grabar({ ...recetaForm, medicoId: Number(recetaForm.medicoId) })
      setModalReceta(false)
      setRecetaForm(RECETA_INICIAL)
      setRecetaErrors({})
      await load()
      toast.success('Receta guardada correctamente')
    } catch {
      toast.error('Error al guardar receta')
    }
    setSaving(false)
  }

  const eliminarReceta = async (id) => {
    const ok = await confirm('¿Deseas eliminar esta receta? Esta acción no se puede deshacer.')
    if (!ok) return
    try { await recetaService.quitar(id); await load(); toast.success('Receta eliminada correctamente') }
    catch (err) { toast.error(`Error al eliminar receta: ${err.message}`) }
  }

  // ============ MEDICAMENTO ============
  const guardarMedicamento = async () => {
    const e = {}
    if (!medForm.nombre.trim())          e.nombre = 'El nombre es requerido'
    if (!medForm.precio || medForm.precio <= 0) e.precio = 'Ingresa un precio válido'
    if (Object.keys(e).length > 0) { setMedErrors(e); return }

    setSaving(true)
    try {
      await medicamentoService.grabar({ ...medForm, precio: Number(medForm.precio) })
      setModalMedicamento(false)
      setMedForm(MED_INICIAL)
      setMedErrors({})
      await load()
      toast.success('Medicamento guardado correctamente')
    } catch {
      toast.error('Error al guardar medicamento')
    }
    setSaving(false)
  }

  const eliminarMedicamento = async (id) => {
    const ok = await confirm('¿Deseas eliminar este medicamento?')
    if (!ok) return
    try { await medicamentoService.quitar(id); await load(); toast.success('Medicamento eliminado correctamente') }
    catch (err) { toast.error(`Error al eliminar medicamento: ${err.message}`) }
  }

  // ============ CARRITO ============
  const agregarMedicamento = async () => {
    const e = {}
    if (!carritoForm.medicamentoId)              e.medicamentoId = 'Selecciona un medicamento'
    if (!carritoForm.cantidad || carritoForm.cantidad <= 0) e.cantidad = 'Ingresa una cantidad válida'
    if (Object.keys(e).length > 0) { setCarritoErrors(e); return }

    setSaving(true)
    try {
      await carritoMedService.agregar({
        ...carritoForm,
        recetaId:      Number(carritoForm.recetaId),
        medicamentoId: Number(carritoForm.medicamentoId),
        cantidad:      Number(carritoForm.cantidad)
      })
      setModalCarrito(false)
      setCarritoForm(CARRITO_INICIAL)
      setCarritoErrors({})
      await load()
      toast.success('Medicamento agregado a la receta')
    } catch {
      toast.error('Error al agregar medicamento')
    }
    setSaving(false)
  }

  const verDetalle = async () => {
    try {
      const data = await carritoMedService.detalleTodos()
      setDetalle(data || [])
    } catch {
      toast.error('Error al cargar detalle')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>💊 Recetas Médicas</h1>
        <p>Gestiona recetas y medicamentos del sistema</p>
      </div>

      {urlMedicoId && (
        <div className="workflow-banner">
          <div className="workflow-steps">
            <span className="step done">📋 Cita</span>
            <span className="step-arrow">→</span>
            <span className="step done">🩺 Atención</span>
            <span className="step-arrow">→</span>
            <span className="step active">💊 Receta</span>
          </div>
          <p>Emitiendo receta para el médico seleccionado</p>
        </div>
      )}

      <div className="tabs" style={{ maxWidth: 300, marginBottom: '1rem' }}>
        {TABS.map(t => (
          <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ============ TAB RECETAS ============ */}
      {tab === 'recetas' && (
        <div className="card">
          <div className="flex-between mb-2">
            <h2>Listado de Recetas</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-ghost" onClick={verDetalle}>📊 Ver Detalle</button>
              <button className="btn btn-primary" onClick={() => setModalReceta(true)}>+ Nueva Receta</button>
            </div>
          </div>
          {loading ? (
            <div className="loading-state"><div className="spinner"></div>Cargando...</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>ID</th><th>Médico</th><th>Fecha</th><th>Estado</th><th>Indicaciones</th><th>Acciones</th></tr></thead>
                <tbody>
                  {recetas.length === 0 ? (
                    <tr><td colSpan={6} className="empty-state">No hay recetas registradas</td></tr>
                  ) : recetas.map(r => (
                    <tr key={r.id}>
                      <td><strong>#{r.id}</strong></td>
                      <td>{medicos.find(m => m.id === r.medicoId)?.nombre ?? '—'}</td>
                      <td>{r.fecha}</td>
                      <td><span className="badge badge-info">{r.estado}</span></td>
                      <td>{r.indicaciones}</td>
                      <td className="action-btns">
                        <button
                          className="btn btn-success btn-sm"
                          title="Agregar medicamento"
                          onClick={() => { setCarritoForm({ ...CARRITO_INICIAL, recetaId: r.id }); setModalCarrito(true) }}
                        >
                          ➕ Med.
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => eliminarReceta(r.id)}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============ TAB MEDICAMENTOS ============ */}
      {tab === 'medicamentos' && (
        <div className="card">
          <div className="flex-between mb-2">
            <h2>Listado de Medicamentos</h2>
            <button className="btn btn-primary" onClick={() => setModalMedicamento(true)}>+ Nuevo Medicamento</button>
          </div>
          {loading ? (
            <div className="loading-state"><div className="spinner"></div>Cargando...</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>ID</th><th>Nombre</th><th>Presentación</th><th>Concentración</th><th>Precio</th><th>Acciones</th></tr></thead>
                <tbody>
                  {medicamentos.length === 0 ? (
                    <tr><td colSpan={6} className="empty-state">No hay medicamentos registrados</td></tr>
                  ) : medicamentos.map(m => (
                    <tr key={m.id}>
                      <td><strong>#{m.id}</strong></td>
                      <td>{m.nombre}</td>
                      <td>{m.presentacion}</td>
                      <td>{m.concentracion}</td>
                      <td>S/. {Number(m.precio).toFixed(2)}</td>
                      <td><button className="btn btn-danger btn-sm" onClick={() => eliminarMedicamento(m.id)}>🗑️</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============ MODAL NUEVA RECETA ============ */}
      {modalReceta && (
        <div className="modal-overlay" onClick={() => setModalReceta(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>💊 Nueva Receta</h2>
              <button className="modal-close" onClick={() => setModalReceta(false)}>✕</button>
            </div>
            <div className="form-grid">
              <div className={`form-group ${recetaErrors.medicoId ? 'has-error' : ''}`} style={{ gridColumn: '1/-1' }}>
                <label>Médico</label>
                <select value={recetaForm.medicoId} onChange={setR('medicoId')}>
                  <option value="">Seleccionar médico...</option>
                  {medicos.map(m => <option key={m.id} value={m.id}>{m.nombre} — {m.especialidad}</option>)}
                </select>
                {recetaErrors.medicoId && <span className="field-error">{recetaErrors.medicoId}</span>}
              </div>
              <div className={`form-group ${recetaErrors.fecha ? 'has-error' : ''}`}>
                <label>Fecha</label>
                <input type="date" value={recetaForm.fecha} onChange={setR('fecha')} />
                {recetaErrors.fecha && <span className="field-error">{recetaErrors.fecha}</span>}
              </div>
              <div className="form-group">
                <label>Estado</label>
                <select value={recetaForm.estado} onChange={setR('estado')}>
                  <option value="ACTIVA">Activa</option>
                  <option value="INACTIVA">Inactiva</option>
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label>Indicaciones</label>
                <input type="text" placeholder="Indicaciones para el paciente (opcional)" value={recetaForm.indicaciones} onChange={setR('indicaciones')} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setModalReceta(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={guardarReceta} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ MODAL AGREGAR MEDICAMENTO A RECETA ============ */}
      {modalCarrito && (
        <div className="modal-overlay" onClick={() => setModalCarrito(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>➕ Agregar Medicamento a Receta</h2>
              <button className="modal-close" onClick={() => setModalCarrito(false)}>✕</button>
            </div>
            <div className="form-grid">
              <div className={`form-group ${carritoErrors.medicamentoId ? 'has-error' : ''}`} style={{ gridColumn: '1/-1' }}>
                <label>Medicamento</label>
                <select value={carritoForm.medicamentoId} onChange={setC('medicamentoId')}>
                  <option value="">Seleccionar medicamento...</option>
                  {medicamentos.map(m => <option key={m.id} value={m.id}>{m.nombre} — {m.presentacion}</option>)}
                </select>
                {carritoErrors.medicamentoId && <span className="field-error">{carritoErrors.medicamentoId}</span>}
              </div>
              <div className={`form-group ${carritoErrors.cantidad ? 'has-error' : ''}`}>
                <label>Cantidad</label>
                <input type="number" placeholder="1" min="1" value={carritoForm.cantidad} onChange={setC('cantidad')} />
                {carritoErrors.cantidad && <span className="field-error">{carritoErrors.cantidad}</span>}
              </div>
              <div className="form-group">
                <label>Dosis</label>
                <input type="text" placeholder="ej. 1 tab cada 8h" value={carritoForm.dosis} onChange={setC('dosis')} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label>Duración</label>
                <input type="text" placeholder="ej. 7 días" value={carritoForm.duracion} onChange={setC('duracion')} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setModalCarrito(false)}>Cancelar</button>
              <button className="btn btn-success" onClick={agregarMedicamento} disabled={saving}>
                {saving ? 'Agregando...' : 'Agregar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ MODAL NUEVO MEDICAMENTO ============ */}
      {modalMedicamento && (
        <div className="modal-overlay" onClick={() => setModalMedicamento(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>💊 Nuevo Medicamento</h2>
              <button className="modal-close" onClick={() => setModalMedicamento(false)}>✕</button>
            </div>
            <div className="form-grid">
              <div className={`form-group ${medErrors.nombre ? 'has-error' : ''}`} style={{ gridColumn: '1/-1' }}>
                <label>Nombre</label>
                <input type="text" placeholder="Nombre del medicamento" value={medForm.nombre} onChange={setM('nombre')} />
                {medErrors.nombre && <span className="field-error">{medErrors.nombre}</span>}
              </div>
              <div className="form-group">
                <label>Presentación</label>
                <input type="text" placeholder="ej. Tableta, Jarabe" value={medForm.presentacion} onChange={setM('presentacion')} />
              </div>
              <div className="form-group">
                <label>Concentración</label>
                <input type="text" placeholder="ej. 500mg" value={medForm.concentracion} onChange={setM('concentracion')} />
              </div>
              <div className={`form-group ${medErrors.precio ? 'has-error' : ''}`}>
                <label>Precio (S/.)</label>
                <input type="number" placeholder="0.00" step="0.01" min="0" value={medForm.precio} onChange={setM('precio')} />
                {medErrors.precio && <span className="field-error">{medErrors.precio}</span>}
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setModalMedicamento(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={guardarMedicamento} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ MODAL DETALLE ============ */}
      {detalle && (
        <div className="modal-overlay" onClick={() => setDetalle(null)}>
          <div className="modal" style={{ maxWidth: 1100 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📊 Detalle de Recetas con Medicamentos</h2>
              <button className="modal-close" onClick={() => setDetalle(null)}>✕</button>
            </div>
            {detalle.length === 0 ? (
              <p className="empty-state">No hay datos de detalle disponibles</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Receta</th><th>Médico</th><th>Fecha</th><th>Indicaciones</th><th>Medicamento</th><th>Cantidad</th><th>Dosis</th><th>Duración</th></tr>
                  </thead>
                  <tbody>
                    {detalle.map((d, i) =>
                      d.medicamentos?.map((m, j) => (
                        <tr key={`${i}-${j}`}>
                          <td><strong>#{d.receta?.id}</strong></td>
                          <td>{d.medico?.nombre ?? '—'}</td>
                          <td>{d.receta?.fecha ?? '—'}</td>
                          <td>{d.receta?.indicaciones ?? '—'}</td>
                          <td>{m.nombre ?? '—'}</td>
                          <td>{m.cantidad}</td>
                          <td>{m.dosis ?? '—'}</td>
                          <td>{m.duracion ?? '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal {...confirmState} onConfirm={handleConfirm} onCancel={handleCancel} />
      <ToastContainer toasts={toasts} />
    </div>
  )
}
