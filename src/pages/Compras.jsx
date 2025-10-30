import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Compras() {
  const [compras, setCompras] = useState([])
  const [filteredCompras, setFilteredCompras] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtroFechaDesde, setFiltroFechaDesde] = useState('')
  const [filtroFechaHasta, setFiltroFechaHasta] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('')

  useEffect(() => {
    fetchCompras()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [compras, filtroFechaDesde, filtroFechaHasta, filtroEstado])

  const fetchCompras = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('compras')
        .select('*')
        .eq('usuario_id', user.id)
        .order('fecha', { ascending: false })

      if (error) throw error
      setCompras(data || [])
      setFilteredCompras(data || [])
    } catch (error) {
      console.error('Error fetching compras:', error)
      alert('Error al cargar las compras')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...compras]

    if (filtroFechaDesde) {
      filtered = filtered.filter(c => c.fecha >= filtroFechaDesde)
    }

    if (filtroFechaHasta) {
      filtered = filtered.filter(c => c.fecha <= filtroFechaHasta)
    }

    if (filtroEstado) {
      filtered = filtered.filter(c => c.estado === filtroEstado)
    }

    setFilteredCompras(filtered)
  }

  const estados = ['Pendiente', 'En Proceso', 'Completada', 'Cancelada']

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Mis Compras</h1>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Fecha Desde</label>
              <input
                type="date"
                value={filtroFechaDesde}
                onChange={(e) => setFiltroFechaDesde(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Fecha Hasta</label>
              <input
                type="date"
                value={filtroFechaHasta}
                onChange={(e) => setFiltroFechaHasta(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Estado</label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="">Todos</option>
                {estados.map(estado => (
                  <option key={estado} value={estado}>{estado}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <button
              onClick={() => {
                setFiltroFechaDesde('')
                setFiltroFechaHasta('')
                setFiltroEstado('')
              }}
              className="text-gray-600 hover:text-gray-800 underline"
            >
              Limpiar filtros
            </button>
          </div>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left">Nombre Carta</th>
                  <th className="px-4 py-3 text-left">Fecha</th>
                  <th className="px-4 py-3 text-left">Precio</th>
                  <th className="px-4 py-3 text-left">Estado</th>
                  <th className="px-4 py-3 text-left">Vendedor</th>
                </tr>
              </thead>
              <tbody>
                {filteredCompras.map((compra) => (
                  <tr key={compra.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{compra.nombre_carta}</td>
                    <td className="px-4 py-3">{compra.fecha}</td>
                    <td className="px-4 py-3">${compra.precio}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          compra.estado === 'Completada'
                            ? 'bg-green-100 text-green-800'
                            : compra.estado === 'Cancelada'
                            ? 'bg-red-100 text-red-800'
                            : compra.estado === 'En Proceso'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {compra.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3">{compra.vendedor || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredCompras.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No hay compras registradas
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

