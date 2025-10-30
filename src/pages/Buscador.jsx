import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Buscador() {
  const [searchTerm, setSearchTerm] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [preciosPromedio, setPreciosPromedio] = useState({})

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setResults([])
      return
    }

    setLoading(true)
    try {
      // Buscar en inventario por nombre, número, rareza o expansión
      const { data, error } = await supabase
        .from('inventario')
        .select('*')
        .or(`nombre_carta.ilike.%${searchTerm}%,expansion.ilike.%${searchTerm}%,rareza.ilike.%${searchTerm}%`)

      if (error) throw error
      setResults(data || [])

      // Calcular precios promedio para cada carta encontrada
      if (data && data.length > 0) {
        const preciosPromedioData = {}
        for (const carta of data) {
          const promedios = await calcularPreciosPromedio(carta.nombre_carta)
          preciosPromedioData[carta.id] = promedios
        }
        setPreciosPromedio(preciosPromedioData)
      }
    } catch (error) {
      console.error('Error searching:', error)
      alert('Error al realizar la búsqueda')
    } finally {
      setLoading(false)
    }
  }

  const calcularPreciosPromedio = async (nombreCarta) => {
    try {
      // Buscar en una tabla de ventas (si existe) o usar datos del inventario
      // Por ahora, simulamos con datos del inventario
      const { data: ventas, error } = await supabase
        .from('compras')
        .select('precio')
        .eq('nombre_carta', nombreCarta)
        .order('fecha', { ascending: false })
        .limit(10)

      if (error) throw error

      const precios = (ventas || []).map(v => parseFloat(v.precio) || 0)

      return {
        promedio3: precios.slice(0, 3).reduce((a, b) => a + b, 0) / Math.min(3, precios.length) || 0,
        promedio5: precios.slice(0, 5).reduce((a, b) => a + b, 0) / Math.min(5, precios.length) || 0,
        promedio10: precios.reduce((a, b) => a + b, 0) / precios.length || 0,
      }
    } catch (error) {
      console.error('Error calculating averages:', error)
      return { promedio3: 0, promedio5: 0, promedio10: 0 }
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm) {
        handleSearch()
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [searchTerm])

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Buscador</h1>

        {/* Barra de búsqueda */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex gap-4">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre, número, rareza o expansión..."
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button
              onClick={handleSearch}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
            >
              🔍 Buscar
            </button>
          </div>
        </div>

        {/* Resultados */}
        {loading && <LoadingSpinner />}

        {!loading && results.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((carta) => (
              <div
                key={carta.id}
                className="bg-white rounded-2xl shadow-xl p-6 hover:scale-105 transition-transform duration-200"
              >
                {carta.id_imagen && (
                  <div className="mb-4 flex justify-center">
                    <img
                      src={carta.id_imagen}
                      alt={carta.nombre_carta}
                      className="max-w-full h-64 object-contain rounded-lg"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/200x280?text=Sin+Imagen'
                      }}
                    />
                  </div>
                )}
                <h3 className="text-xl font-bold mb-2">{carta.nombre_carta}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Rareza:</span>
                    <span className="font-semibold">{carta.rareza}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expansión:</span>
                    <span className="font-semibold">{carta.expansion}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Precio Actual:</span>
                    <span className="font-semibold text-blue-600">${carta.precio}</span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <p className="text-xs text-gray-500 mb-2">Precios Promedio:</p>
                    {preciosPromedio[carta.id] ? (
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Últimas 3 ventas:</span>
                          <span className="font-semibold">
                            ${preciosPromedio[carta.id].promedio3.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Últimas 5 ventas:</span>
                          <span className="font-semibold">
                            ${preciosPromedio[carta.id].promedio5.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Últimas 10 ventas:</span>
                          <span className="font-semibold">
                            ${preciosPromedio[carta.id].promedio10.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400">Calculando promedios...</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && searchTerm && results.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-xl">No se encontraron resultados para "{searchTerm}"</p>
          </div>
        )}

        {!loading && !searchTerm && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-xl">Ingresa un término de búsqueda para comenzar</p>
          </div>
        )}
      </div>
    </div>
  )
}

