// ===============================
// BASE URLs
// ===============================
const BASES = {
  medico:       'http://localhost:8084',
  periodo:      'http://localhost:8085',
  horario:      'http://localhost:8086',
  carrito:      'http://localhost:8087',
  paciente:     'http://localhost:8088',
  cita:         'http://localhost:8089',
  atencion:     'http://localhost:8090',
  receta:       'http://localhost:8092',
  carritoMed:   'http://localhost:8093',
  medicamento:  'http://localhost:8094'
}

// ===============================
// HELPERS
// ===============================
const json = async (res) => {
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json().catch(() => ({}))
}

const del = async (res) => {
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.text().then(() => ({})).catch(() => ({}))
}

// =====================================================
// MEDICO (8084)
// =====================================================
export const medicoService = {
  listar: () =>
    fetch(`${BASES.medico}/medico/listar`).then(json),

  buscar: (id) =>
    fetch(`${BASES.medico}/medico/buscar/${id}`).then(json),

  grabar: (data) =>
    fetch(`${BASES.medico}/medico/grabar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(json),

  quitar: (id) =>
    fetch(`${BASES.medico}/medico/quitar/${id}`, {
      method: 'DELETE',
    }).then(del),
}

// =====================================================
// PERIODO (8085)
// =====================================================
export const periodoService = {
  listar: () =>
    fetch(`${BASES.periodo}/periodo/listar`).then(json),

  grabar: (data) =>
    fetch(`${BASES.periodo}/periodo/grabar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(json),

  quitar: (id) =>
    fetch(`${BASES.periodo}/periodo/quitar/${id}`, {
      method: 'DELETE',
    }).then(del),
}

// =====================================================
// HORARIO (8086)
// =====================================================
export const horarioService = {
  listar: () =>
    fetch(`${BASES.horario}/horario/listar`).then(json),

  grabar: (data) =>
    fetch(`${BASES.horario}/horario/grabar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(json),

  quitar: (id) =>
    fetch(`${BASES.horario}/horario/quitar/${id}`, {
      method: 'DELETE',
    }).then(del),
}

// =====================================================
// CARRITO PERIODO (8087) ✅ SOLO UNA VEZ
// =====================================================
export const carritoService = {
  listar: () =>
    fetch(`${BASES.carrito}/carritoperiodo/listar`).then(json),

  detalle: (id) =>
    fetch(`${BASES.carrito}/carritoperiodo/detalle/${id}`).then(json),

  detalleTodos: () =>
    fetch(`${BASES.carrito}/carritoperiodo/detalle`).then(json),

  agregar: (data) =>
    fetch(`${BASES.carrito}/carritoperiodo/agregar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(json),

  quitar: (id) =>
    fetch(`${BASES.carrito}/carritoperiodo/quitar/${id}`, {
      method: 'DELETE',
    }).then(del),
}

// =====================================================
// PACIENTE (8088)
// =====================================================
export const pacienteService = {
  listar: () =>
    fetch(`${BASES.paciente}/paciente/listar`).then(json),

  buscar: (id) =>
    fetch(`${BASES.paciente}/paciente/buscar/${id}`).then(json),

  grabar: (data) =>
    fetch(`${BASES.paciente}/paciente/grabar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(json),

  quitar: (id) =>
    fetch(`${BASES.paciente}/paciente/quitar/${id}`, {
      method: 'DELETE',
    }).then(del),
}

// =====================================================
// CITA (8089)
// =====================================================
export const citaService = {
  listar: () =>
    fetch(`${BASES.cita}/cita/listar`).then(json),

  buscar: (id) =>
    fetch(`${BASES.cita}/cita/buscar/${id}`).then(json),

  detalle: (id) =>
    fetch(`${BASES.cita}/cita/detalle/${id}`).then(json),

  detalleTodos: () =>
    fetch(`${BASES.cita}/cita/detalle`).then(json),

  grabar: (data) =>
    fetch(`${BASES.cita}/cita/grabar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(json),

  quitar: (id) =>
    fetch(`${BASES.cita}/cita/quitar/${id}`, {
      method: 'DELETE',
    }).then(del),
}

// =====================================================
// ATENCION MEDICA (8090)
// =====================================================
export const atencionService = {
  listar: () =>
    fetch(`${BASES.atencion}/atencion/listar`).then(json),

  buscar: (id) =>
    fetch(`${BASES.atencion}/atencion/buscar/${id}`).then(json),

  detalle: (id) =>
    fetch(`${BASES.atencion}/atencion/detalle/${id}`).then(json),

  detalleTodos: () =>
    fetch(`${BASES.atencion}/atencion/detalle`).then(json),

  grabar: (data) =>
    fetch(`${BASES.atencion}/atencion/grabar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(json),

  eliminar: (id) =>
    fetch(`${BASES.atencion}/atencion/eliminar/${id}`, {
      method: 'DELETE',
    }).then(del),
}

// =====================================================
// RECETA (8092)
// =====================================================
export const recetaService = {
  listar: () =>
    fetch(`${BASES.receta}/receta/listar`).then(json),

  buscar: (id) =>
    fetch(`${BASES.receta}/receta/buscar/${id}`).then(json),

  grabar: (data) =>
    fetch(`${BASES.receta}/receta/grabar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(json),

  quitar: (id) =>
    fetch(`${BASES.receta}/receta/quitar/${id}`, {
      method: 'DELETE',
    }).then(del),
}

// =====================================================
// CARRITO MEDICAMENTOS (8093)
// =====================================================
export const carritoMedService = {
  listar: () =>
    fetch(`${BASES.carritoMed}/carritomedicamentos/listar`).then(json),

  detalle: (id) =>
    fetch(`${BASES.carritoMed}/carritomedicamentos/detalle/${id}`).then(json),

  detalleTodos: () =>
    fetch(`${BASES.carritoMed}/carritomedicamentos/detalle`).then(json),

  agregar: (data) =>
    fetch(`${BASES.carritoMed}/carritomedicamentos/agregar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(json),

  quitar: (id) =>
    fetch(`${BASES.carritoMed}/carritomedicamentos/quitar/${id}`, {
      method: 'DELETE',
    }).then(del),
}

// =====================================================
// MEDICAMENTO (8094)
// =====================================================
export const medicamentoService = {
  listar: () =>
    fetch(`${BASES.medicamento}/medicamento/listar`).then(json),

  buscar: (id) =>
    fetch(`${BASES.medicamento}/medicamento/buscar/${id}`).then(json),

  grabar: (data) =>
    fetch(`${BASES.medicamento}/medicamento/grabar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(json),

  quitar: (id) =>
    fetch(`${BASES.medicamento}/medicamento/quitar/${id}`, {
      method: 'DELETE',
    }).then(del),
}
