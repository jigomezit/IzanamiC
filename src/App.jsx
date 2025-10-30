import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from './supabaseClient'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Inventario from './pages/Inventario'
import Clientes from './pages/Clientes'
import Claims from './pages/Claims'
import Buscador from './pages/Buscador'
import Estadisticas from './pages/Estadisticas'
import Tiendas from './pages/Tiendas'
import Compras from './pages/Compras'
import ComprasAdmin from './pages/ComprasAdmin'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // Verificar sesión actual
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Escuchar cambios en la autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session) {
        navigate('/')
      }
    })

    return () => subscription.unsubscribe()
  }, [navigate])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
      <Route
        path="/*"
        element={
          user ? (
            <div className="min-h-screen">
              <Navbar user={user} />
              <Routes>
                <Route path="/" element={<Dashboard user={user} />} />
                <Route path="/inventario" element={<Inventario />} />
                <Route path="/clientes" element={<Clientes />} />
                <Route path="/claims" element={<Claims />} />
                <Route path="/buscador" element={<Buscador />} />
                <Route path="/estadisticas" element={<Estadisticas />} />
                <Route path="/tiendas" element={<Tiendas />} />
                <Route path="/compras" element={<Compras />} />
                <Route path="/compras-admin" element={<ComprasAdmin />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </div>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
    </Routes>
  )
}

export default App

