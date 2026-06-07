# Sistema de Gestión de Clínica Médica

Sistema completo de gestión clínica con arquitectura de microservicios.

## Estructura

```
clinica-sistema/
├── frontend/        # React + Vite (interfaz de usuario)
└── backend/         # Spring Boot Microservicios
    ├── AtencionMedica/     (puerto 8090)
    ├── CarritoMedicamentos/(puerto 8093)
    ├── CarritoPeriodo/     (puerto 8087)
    ├── Cita1/              (puerto 8089)
    ├── Horario/            (puerto 8086)
    ├── Medicamento/        (puerto 8094)
    ├── Medico2/            (puerto 8084)
    ├── Paciente1/          (puerto 8088)
    ├── Periodo/            (puerto 8085)
    └── Receta/             (puerto 8092)
```

## Tecnologías

- **Frontend:** React 18, Vite, React Router
- **Backend:** Java Spring Boot, Spring Data JPA
- **Base de datos:** MySQL
- **Registro de servicios:** Eureka

## Ejecución

### Backend
Abrir cada proyecto en NetBeans y ejecutarlos con Maven.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
