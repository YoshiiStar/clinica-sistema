import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { atencionService, citaService, medicoService } from '../services/api.js'
import { useToast }   from '../hooks/useToast.js'
import { useConfirm } from '../hooks/useConfirm.js'
import ToastContainer from '../components/Toast.jsx'
import ConfirmModal   from '../components/ConfirmModal.jsx'

const FORM_INICIAL = {
  citaId: '', medicoId: '', fechaAtencion: '', diagnostico: '', observacion: ''
}

export default function AtencionMedica() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const urlCitaId   = searchParams.get('citaId')   || ''
  const urlMedicoId = searchParams.get('medicoId') || ''
  const urlPaciente = searchParams.get('paciente') || ''

  const [atenciones, setAtenciones] = useState([])
  const [citas, setCitas]           = useState([])
  const [medicos, setMedicos]       = useState([])
  const [detalle, setDetalle]       = useState(null)
  const [loading, setLoading]       = useState(false)
  const [modal, setModal]           = useState(!!urlCitaId)
  const [form, setForm]             = useState({ ...FORM_INICIAL, citaId: urlCitaId, medicoId: urlMedicoId })
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving]         = useState(false)
  const [citaAtendida, setCitaAtendida] = useState(null)

  const { toasts, toast }                             = useToast()
  const { confirm, confirmState, handleConfirm, handleCancel } = useConfirm()

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    if (formErrors[k]) setFormErrors(er => ({ ...er, [k]: '' }))
  }

  const load = async () => {
    setLoading(true)
    try {
      const [a, c, m] = await Promise.allSettled([
        atencionService.listar(),
        citaService.listar(),
        medicoService.listar(),
      ])
      if (a.status === 'fulfilled') setAtenciones(a.value || [])
      if (c.status === 'fulfilled') setCitas(c.value || [])
      if (m.status === 'fulfilled') setMedicos(m.value || [])
    } catch {
      toast.error('Error al cargar datos')
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const verDetalle = async () => {
    try {
      const data = await atencionService.detalleTodos()
      setDetalle(Array.isArray(data) ? data : [])
    } catch {
      toast.error('Error al cargar detalle')
    }
  }

  const validateForm = () => {
    const e = {}
    if (!form.citaId)            e.citaId        = 'Selecciona una cita'
    if (!form.medicoId)          e.medicoId      = 'Selecciona un médico'
    if (!form.fechaAtencion)     e.fechaAtencion = 'La fecha es requerida'
    if (!form.diagnostico.trim()) e.diagnostico  = 'El diagnóstico es requerido'
    return e
  }

  const guardar = async () => {
    const e = validateForm()
    if (Object.keys(e).length > 0) { setFormErrors(e); return }
    setSaving(true)
    try {
      await atencionService.grabar({
        ...form,
        citaId:   Number(form.citaId),
        medicoId: Number(form.medicoId),
      })
      const medicoGuardado = form.medicoId
      setModal(false)
      setForm(FORM_INICIAL)
      setFormErrors({})
      await load()
      toast.success('Atención guardada correctamente')
      if (urlCitaId) setCitaAtendida({ citaId: urlCitaId, medicoId: medicoGuardado })
    } catch (err) {
      toast.error(`Error al guardar atención: ${err.message}`)
    }
    setSaving(false)
  }

  const deleteAtencion = async (id) => {
    const ok = await confirm('¿Deseas eliminar esta atención? Esta acción no se puede deshacer.')
    if (!ok) return
    try { await atencionService.eliminar(id); await load(); toast.success('Atención eliminada correctamente') }
    catch (err) { toast.error(`Error al eliminar atención: ${err.message}`) }
  }

  return (
    <div>
      <div className="page-header">
        <h1>🩺 Atención Médica</h1>
        <p>Registra y consulta las atenciones médicas</p>
      </div>

      {urlCitaId && (
        <div className="workflow-banner">
          <div className="workflow-steps">
            <span className="step done">📋 Cita #{urlCitaId}</span>
            <span className="step-arrow">→</span>
            <span className="step active">🩺 Atención</span>
            <span className="step-arrow">→</span>
            <span className="step">💊 Receta</span>
          </div>
          {urlPaciente && <p>Atendiendo a: <strong>{decodeURIComponent(urlPaciente)}</strong></p>}
        </div>
      )}

      {citaAtendida && (
        <div className="success-workflow">
          <span>✅ Atención registrada exitosamente.</span>
          <button className="btn btn-primary" onClick={() => navigate(`/receta?medicoId=${citaAtendida.medicoId}`)}>
            💊 Ir a Emitir Receta
          </button>
        </div>
      )}

      <div className="card">
        <div className="flex-between mb-2">
          <h2 className="section-title">Registro de Atenciones</h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-ghost" onClick={verDetalle}>📊 Ver Detalle</button>
            <button className="btn btn-primary" onClick={() => setModal(true)}>+ Nueva Atención</button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state"><div className="spinner"></div>Cargando...</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>ID</th><th>Cita</th><th>Médico</th><th>Fecha</th><th>Diagnóstico</th><th>Observación</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {atenciones.length === 0 ? (
                  <tr><td colSpan={7} className="empty-state">No hay atenciones registradas</td></tr>
                ) : atenciones.map(a => (
                  <tr key={a.id}>
                    <td><strong>#{a.id}</strong></td>
                    <td>Cita #{a.citaId}</td>
                    <td>{medicos.find(m => m.id === a.medicoId)?.nombre ?? '—'}</td>
                    <td>{a.fechaAtencion}</td>
                    <td>{a.diagnostico}</td>
                    <td>{a.observacion}</td>
                    <td><button className="btn btn-danger btn-sm" onClick={() => deleteAtencion(a.id)}>🗑️</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL NUEVA ATENCIÓN */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🩺 Nueva Atención</h2>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <div className="form-grid">
              <div className={`form-group ${formErrors.citaId ? 'has-error' : ''}`}>
                <label>Cita</label>
                <select value={form.citaId} onChange={set('citaId')}>
                  <option value="">Seleccionar cita...</option>
                  {citas.map(c => <option key={c.id} value={c.id}>Cita #{c.id}</option>)}
                </select>
                {formErrors.citaId && <span className="field-error">{formErrors.citaId}</span>}
              </div>
              <div className={`form-group ${formErrors.medicoId ? 'has-error' : ''}`}>
                <label>Médico</label>
                <select value={form.medicoId} onChange={set('medicoId')}>
                  <option value="">Seleccionar médico...</option>
                  {medicos.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                </select>
                {formErrors.medicoId && <span className="field-error">{formErrors.medicoId}</span>}
              </div>
              <div className={`form-group ${formErrors.fechaAtencion ? 'has-error' : ''}`}>
                <label>Fecha de Atención</label>
                <input type="date" value={form.fechaAtencion} onChange={set('fechaAtencion')} />
                {formErrors.fechaAtencion && <span className="field-error">{formErrors.fechaAtencion}</span>}
              </div>
              <div className={`form-group ${formErrors.diagnostico ? 'has-error' : ''}`} style={{ gridColumn: '1/-1' }}>
                <label>Diagnóstico</label>
                <input type="text" placeholder="Diagnóstico médico" value={form.diagnostico} onChange={set('diagnostico')} />
                {formErrors.diagnostico && <span className="field-error">{formErrors.diagnostico}</span>}
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label>Observación</label>
                <input type="text" placeholder="Observaciones adicionales (opcional)" value={form.observacion} onChange={set('observacion')} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={guardar} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETALLE */}
      {detalle && detalle.length > 0 && (
        <div className="modal-overlay" onClick={() => setDetalle(null)}>
          <div className="modal" style={{ maxWidth: 800 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📊 Detalle de Atenciones</h2>
              <button className="modal-close" onClick={() => setDetalle(null)}>✕</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Atención</th><th>Cita</th><th>Médico</th><th>Paciente</th></tr></thead>
                <tbody>
                  {detalle.map((d, i) => (
                    <tr key={i}>
                      <td>
                        <strong>#{d.atencion?.id}</strong><br />
                        {d.atencion?.fechaAtencion}<br />
                        <em>{d.atencion?.diagnostico}</em><br />
                        <small>{d.atencion?.observacion}</small>
                      </td>
                      <td>
                        #{d.cita?.id}<br />
                        {d.cita?.fecha}<br />
                        <span className="badge badge-info">{d.cita?.estado}</span>
                      </td>
                      <td>{d.medico?.nombre}<br /><small>{d.medico?.especialidad}</small></td>
                      <td>{d.paciente?.nombre}<br /><small>DNI: {d.paciente?.dni}</small></td>
                    </tr>
                  ))}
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
