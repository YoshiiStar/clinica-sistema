import { Routes, Route } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Home from './vistas/Home.jsx'
import Horario from './vistas/Horario.jsx'
import Cita from './vistas/Cita.jsx'
import AtencionMedica from './vistas/AtencionMedica.jsx'
import Receta from './vistas/Receta.jsx'

export default function App() {
  return (
    <div className="app-wrapper">
      <Header />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/horario" element={<Horario />} />
          <Route path="/cita" element={<Cita />} />
          <Route path="/atencion" element={<AtencionMedica />} />
          <Route path="/receta" element={<Receta />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
