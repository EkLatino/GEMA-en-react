import { Routes, Route } from 'react-router-dom'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Herramientas from './pages/Herramientas'
import Prestamos from './pages/Prestamos'
import Devoluciones from './pages/Devoluciones'
import Solicitudes from './pages/Solicitudes'
import Reportes from './pages/Reportes'
import Registro from './pages/Registro'

{/* Trae el diseño principal y dentro de ella se envuelven las otras páginas que son interfaz */}
import MainLayout from './layouts/MainLayout'

{/* RutaProtegida va a controlar las otras rutas verificando si un usuario tiene acceso desde Supabase */}
import RutaProtegida from './components/RutaProtegida'


function App() {
  return (
    <Routes>
      {/* Páginas públicas */}
      <Route path="/" element={<Login />} />
      <Route path="/registro" element={<Registro />} />   {/* Queda afuera del MainLayout */}

      {/* Solo entra quien tenga sesión y este autorizado */}
      <Route element={<RutaProtegida />}>

        {/* Todas estas comparten el mismo MainLayout */}
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/herramientas" element={<Herramientas />} />
          <Route path="/prestamos" element={<Prestamos />} />
          <Route path="/devoluciones" element={<Devoluciones />} />
          <Route path="/solicitudes" element={<Solicitudes />} />
          <Route path="/reportes" element={<Reportes />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App;
{/* Las interfaces las protege RutaProtegida para que no se muestre la página sino al usuario autorizado */}
{/* Desde Supabase las protege RLS para que no puedan ser modificados aparta del administrador */}