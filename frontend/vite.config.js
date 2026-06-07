import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const HOST = env.VITE_API_HOST || 'localhost'

  // Usar regex con ^/ruta/ para que solo capture subpaths (API calls)
  // y NO interfiera con rutas React como /horario, /cita, /atencion, /receta
  const proxy = {
    '^/medico/':              { target: `http://${HOST}:8084`, changeOrigin: true },
    '^/periodo/':             { target: `http://${HOST}:8085`, changeOrigin: true },
    '^/horario/':             { target: `http://${HOST}:8086`, changeOrigin: true },
    '^/carritoperiodo/':      { target: `http://${HOST}:8087`, changeOrigin: true },
    '^/paciente/':            { target: `http://${HOST}:8088`, changeOrigin: true },
    '^/cita/':                { target: `http://${HOST}:8089`, changeOrigin: true },
    '^/atencion/':            { target: `http://${HOST}:8090`, changeOrigin: true },
    '^/receta/':              { target: `http://${HOST}:8092`, changeOrigin: true },
    '^/carritomedicamentos/': { target: `http://${HOST}:8093`, changeOrigin: true },
    '^/medicamento/':         { target: `http://${HOST}:8094`, changeOrigin: true },
  }

  return {
    plugins: [react()],
    server: { proxy },
  }
})
