import { useEffect, useState } from 'react'
import { atencionService, citaService, medicoService } from '../services/api.js'

export default function AtencionMedica() {

  const [atenciones, setAtenciones] = useState([])
  const [citas, setCitas] = useState([])
  const [medicos, setMedicos] = useState([])
  const [detalle, setDetalle] = useState(null)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(false)

  const [form, setForm] = useState({
    citaId: '',
    medicoId: '',
    fechaAtencion: '',
    diagnostico: '',
    observacion: ''
  })

  // =========================
  // CARGAR DATOS
  // =========================
  const load = async () => {
    try {
      setError('')
      const [a, c, m] = await Promise.all([
        atencionService.listar(),
        citaService.listar(),
        medicoService.listar(),
      ])

      setAtenciones(a || [])
      setCitas(c || [])
      setMedicos(m || [])

    } catch (e) {
      console.error(e)
      setError('Error al cargar datos')
    }
  }

  useEffect(() => { load() }, [])

  // =========================
  // VER DETALLE
  // =========================
  const verDetalle = async () => {
    try {
      setError('')
      const data = await atencionService.detalleTodos()
      setDetalle(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
      setError('Error al cargar detalle')
    }
  }

  // =========================
  // GUARDAR ATENCION
  // =========================
  const guardar = async () => {
    try {
      await atencionService.grabar(form)
      setModal(false)
      setForm({
        citaId: '',
        medicoId: '',
        fechaAtencion: '',
        diagnostico: '',
        observacion: ''
      })
      await load()
    } catch (e) {
      console.error(e)
      setError('Error al guardar atención')
    }
  }

  // =========================
  // ELIMINAR
  // =========================
  const deleteAtencion = async (id) => {
    if (!confirm('¿Eliminar atención?')) return
    try {
      await atencionService.eliminar(id)
      await load()
    } catch {
      setError('Error al eliminar')
    }
  }

  return (
    <div>

      <div className="page-header">
        <h1>🩺 Atención Médica</h1>
        <p>Registra y consulta las atenciones médicas</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">

        <div className="flex-between mb-2">
          <h2 className="section-title">Registro de Atenciones</h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-ghost" onClick={verDetalle}>
              📊 Ver Detalle
            </button>
            <button className="btn btn-primary" onClick={() => setModal(true)}>
              + Nueva Atención
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Cita</th>
                <th>Médico</th>
                <th>Fecha</th>
                <th>Diagnóstico</th>
                <th>Observación</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {atenciones.map(a => (
                <tr key={a.id}>
                  <td>#{a.id}</td>
                  <td>Cita #{a.citaId}</td>
                  <td>{medicos.find(m => m.id === a.medicoId)?.nombre}</td>
                  <td>{a.fechaAtencion}</td>
                  <td>{a.diagnostico}</td>
                  <td>{a.observacion}</td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteAtencion(a.id)}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* ================= MODAL NUEVA ATENCION ================= */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>

            <div className="modal-header">
              <h2>Nueva Atención</h2>
              <button onClick={() => setModal(false)}>✕</button>
            </div>

            <div className="modal-body">

              <select
                value={form.citaId}
                onChange={e => setForm({ ...form, citaId: Number(e.target.value) })}
              >
                <option value="">Seleccione Cita</option>
                {citas.map(c => (
                  <option key={c.id} value={c.id}>
                    Cita #{c.id}
                  </option>
                ))}
              </select>

              <select
                value={form.medicoId}
                onChange={e => setForm({ ...form, medicoId: Number(e.target.value) })}
              >
                <option value="">Seleccione Médico</option>
                {medicos.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.nombre}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={form.fechaAtencion}
                onChange={e => setForm({ ...form, fechaAtencion: e.target.value })}
              />

              <input
                type="text"
                placeholder="Diagnóstico"
                value={form.diagnostico}
                onChange={e => setForm({ ...form, diagnostico: e.target.value })}
              />

              <input
                type="text"
                placeholder="Observación"
                value={form.observacion}
                onChange={e => setForm({ ...form, observacion: e.target.value })}
              />

              <div style={{ marginTop: '1rem' }}>
                <button className="btn btn-primary" onClick={guardar}>
                  Guardar
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL DETALLE ================= */}
      {detalle && detalle.length > 0 && (
        <div className="modal-overlay" onClick={() => setDetalle(null)}>
          <div className="modal" style={{ maxWidth: 800 }} onClick={e => e.stopPropagation()}>

            <div className="modal-header">
              <h2>📊 Detalle de Atenciones</h2>
              <button onClick={() => setDetalle(null)}>✕</button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Atención</th>
                    <th>Cita</th>
                    <th>Médico</th>
                    <th>Paciente</th>
                  </tr>
                </thead>

                <tbody>
                  {detalle.map((d, i) => (
                    <tr key={i}>
                      <td>
                        #{d.atencion?.id}<br />
                        {d.atencion?.fechaAtencion}<br />
                        <strong>{d.atencion?.diagnostico}</strong><br />
                        {d.atencion?.observacion}
                      </td>
                      <td>
                        #{d.cita?.id}<br />
                        {d.cita?.fecha}<br />
                        {d.cita?.estado}
                      </td>
                      <td>
                        {d.medico?.nombre}<br />
                        {d.medico?.especialidad}
                      </td>
                      <td>
                        {d.paciente?.nombre}<br />
                        DNI: {d.paciente?.dni}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}