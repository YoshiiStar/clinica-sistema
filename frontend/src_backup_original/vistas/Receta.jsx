import { useEffect, useState } from 'react'
import {
  recetaService,
  medicoService,
  medicamentoService,
  carritoMedService
} from '../services/api.js'

export default function Recetas() {

  const [tab, setTab] = useState('recetas')

  const [recetas, setRecetas] = useState([])
  const [medicos, setMedicos] = useState([])
  const [medicamentos, setMedicamentos] = useState([])

  const [detalle, setDetalle] = useState(null)

  const [modalReceta, setModalReceta] = useState(false)
  const [modalCarrito, setModalCarrito] = useState(false)
  const [modalMedicamento, setModalMedicamento] = useState(false)

  const [recetaForm, setRecetaForm] = useState({
    medicoId: '',
    fecha: '',
    estado: 'ACTIVA',
    indicaciones: ''
  })

  const [carritoForm, setCarritoForm] = useState({
    recetaId: '',
    medicamentoId: '',
    cantidad: '',
    dosis: '',
    duracion: ''
  })

  const [medForm, setMedForm] = useState({
    nombre: '',
    presentacion: '',
    concentracion: '',
    precio: ''
  })

  // =========================
  // LOAD
  // =========================
  const load = async () => {
    const [r, m, meds] = await Promise.all([
      recetaService.listar(),
      medicoService.listar(),
      medicamentoService.listar()
    ])

    setRecetas(r || [])
    setMedicos(m || [])
    setMedicamentos(meds || [])
  }

  useEffect(() => { load() }, [])

  // =========================
  // RECETA
  // =========================
  const guardarReceta = async () => {
    await recetaService.grabar(recetaForm)
    setModalReceta(false)
    setRecetaForm({
      medicoId: '',
      fecha: '',
      estado: 'ACTIVA',
      indicaciones: ''
    })
    await load()
  }

  const eliminarReceta = async (id) => {
    if (!confirm('¿Eliminar receta?')) return
    await recetaService.quitar(id)
    await load()
  }

  // =========================
  // MEDICAMENTO CRUD
  // =========================
  const guardarMedicamento = async () => {
    await medicamentoService.grabar({
      ...medForm,
      precio: Number(medForm.precio)
    })
    setModalMedicamento(false)
    setMedForm({
      nombre: '',
      presentacion: '',
      concentracion: '',
      precio: ''
    })
    await load()
  }

  const eliminarMedicamento = async (id) => {
    if (!confirm('¿Eliminar medicamento?')) return
    await medicamentoService.quitar(id)
    await load()
  }

  // =========================
  // CARRITO
  // =========================
  const agregarMedicamento = async () => {
    await carritoMedService.agregar({
      ...carritoForm,
      recetaId: Number(carritoForm.recetaId),
      medicamentoId: Number(carritoForm.medicamentoId),
      cantidad: Number(carritoForm.cantidad)
    })
    setModalCarrito(false)
    setCarritoForm({
      recetaId: '',
      medicamentoId: '',
      cantidad: '',
      dosis: '',
      duracion: ''
    })
  }

  const verDetalle = async () => {
    const data = await carritoMedService.detalleTodos()
    setDetalle(data || [])
  }

  return (
    <div>

      <div className="page-header">
        <h1>💊 Recetas Médicas</h1>
      </div>

      {/* ================= TABS ================= */}
      <div className="tabs-container">
        <div
          className={`tab ${tab === 'recetas' ? 'active' : ''}`}
          onClick={() => setTab('recetas')}
        >
          Recetas
        </div>

        <div
          className={`tab ${tab === 'medicamentos' ? 'active' : ''}`}
          onClick={() => setTab('medicamentos')}
        >
          Medicamentos
        </div>
      </div>

      {/* ================= TAB RECETAS ================= */}
      {tab === 'recetas' && (
        <div className="card">

          <div className="flex-between mb-2">
            <h2>Listado de Recetas</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-ghost" onClick={verDetalle}>
                📊 Ver Detalle
              </button>
              <button className="btn btn-primary" onClick={() => setModalReceta(true)}>
                + Nueva Receta
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Médico</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Indicaciones</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {recetas.map(r => (
                  <tr key={r.id}>
                    <td>#{r.id}</td>
                    <td>{medicos.find(m => m.id === r.medicoId)?.nombre}</td>
                    <td>{r.fecha}</td>
                    <td>{r.estado}</td>
                    <td>{r.indicaciones}</td>
                    <td>
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => {
                          setCarritoForm({ ...carritoForm, recetaId: r.id, medicamentoId: '', cantidad: '', dosis: '', duracion: '' })
                          setModalCarrito(true)
                        }}
                      >
                        ➕ Medicamento
                      </button>

                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => eliminarReceta(r.id)}
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB MEDICAMENTOS ================= */}
      {tab === 'medicamentos' && (
        <div className="card">
          <div className="flex-between mb-2">
            <h2>Listado de Medicamentos</h2>
            <button
              className="btn btn-primary"
              onClick={() => setModalMedicamento(true)}
            >
              + Nuevo Medicamento
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Presentación</th>
                  <th>Concentración</th>
                  <th>Precio</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {medicamentos.map(m => (
                  <tr key={m.id}>
                    <td>#{m.id}</td>
                    <td>{m.nombre}</td>
                    <td>{m.presentacion}</td>
                    <td>{m.concentracion}</td>
                    <td>S/. {m.precio}</td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => eliminarMedicamento(m.id)}
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= MODAL RECETA ================= */}
      {modalReceta && (
        <div className="modal-overlay" onClick={() => setModalReceta(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nueva Receta</h2>

            <select
              value={recetaForm.medicoId}
              onChange={e =>
                setRecetaForm({
                  ...recetaForm,
                  medicoId: Number(e.target.value)
                })
              }
            >
              <option value="">Seleccione Médico</option>
              {medicos.map(m => (
                <option key={m.id} value={m.id}>{m.nombre}</option>
              ))}
            </select>

            <input
              type="date"
              value={recetaForm.fecha}
              onChange={e =>
                setRecetaForm({ ...recetaForm, fecha: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Indicaciones"
              value={recetaForm.indicaciones}
              onChange={e =>
                setRecetaForm({ ...recetaForm, indicaciones: e.target.value })
              }
            />

            <button className="btn btn-primary" onClick={guardarReceta}>
              Guardar
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL CARRITO ================= */}
      {modalCarrito && (
        <div className="modal-overlay" onClick={() => setModalCarrito(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Agregar Medicamento</h2>

            <select
              value={carritoForm.medicamentoId}
              onChange={e =>
                setCarritoForm({
                  ...carritoForm,
                  medicamentoId: Number(e.target.value)
                })
              }
            >
              <option value="">Seleccione Medicamento</option>
              {medicamentos.map(m => (
                <option key={m.id} value={m.id}>{m.nombre}</option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Cantidad"
              value={carritoForm.cantidad}
              onChange={e =>
                setCarritoForm({ ...carritoForm, cantidad: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Dosis"
              value={carritoForm.dosis}
              onChange={e =>
                setCarritoForm({ ...carritoForm, dosis: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Duración"
              value={carritoForm.duracion}
              onChange={e =>
                setCarritoForm({ ...carritoForm, duracion: e.target.value })
              }
            />

            <button className="btn btn-success" onClick={agregarMedicamento}>
              Agregar
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL MEDICAMENTO (✅ agregado) ================= */}
      {modalMedicamento && (
        <div className="modal-overlay" onClick={() => setModalMedicamento(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nuevo Medicamento</h2>

            <input
              type="text"
              placeholder="Nombre"
              value={medForm.nombre}
              onChange={e => setMedForm({ ...medForm, nombre: e.target.value })}
            />

            <input
              type="text"
              placeholder="Presentación"
              value={medForm.presentacion}
              onChange={e => setMedForm({ ...medForm, presentacion: e.target.value })}
            />

            <input
              type="text"
              placeholder="Concentración"
              value={medForm.concentracion}
              onChange={e => setMedForm({ ...medForm, concentracion: e.target.value })}
            />

            <input
              type="number"
              placeholder="Precio"
              value={medForm.precio}
              onChange={e => setMedForm({ ...medForm, precio: e.target.value })}
            />

            <button className="btn btn-primary" onClick={guardarMedicamento}>
              Guardar
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL DETALLE ================= */}
      {detalle && (
        <div className="modal-overlay" onClick={() => setDetalle(null)}>
          <div className="modal" style={{ maxWidth: 1100 }} onClick={e => e.stopPropagation()}>
            <h2>📊 Detalle de Recetas</h2>

            {detalle.length === 0 && <p>No hay datos</p>}

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Receta</th>
                    <th>Médico</th>
                    <th>Fecha</th>
                    <th>Indicaciones</th>
                    <th>Medicamento</th>
                    <th>Cantidad</th>
                    <th>Dosis</th>
                    <th>Duración</th>
                  </tr>
                </thead>
                <tbody>
                  {detalle.map((d, i) =>
                    d.medicamentos?.map((m, j) => (
                      <tr key={`${i}-${j}`}>
                        <td>#{d.receta?.id}</td>
                        <td>{d.medico?.nombre}</td>
                        <td>{d.receta?.fecha}</td>
                        <td>{d.receta?.indicaciones}</td>
                        <td>{m.nombre}</td>
                        <td>{m.cantidad}</td>
                        <td>{m.dosis}</td>
                        <td>{m.duracion}</td>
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