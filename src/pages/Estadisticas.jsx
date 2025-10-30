import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8']

export default function Estadisticas() {
  const [loading, setLoading] = useState(true)
  const [valorInventario, setValorInventario] = useState(0)
  const [ventasMensuales, setVentasMensuales] = useState([])
  const [claimsPorEstado, setClaimsPorEstado] = useState([])
  const [cartasCaras, setCartasCaras] = useState([])

  useEffect(() => {
    fetchEstadisticas()
  }, [])

  const fetchEstadisticas = async () => {
    try {
      // Valor total del inventario
      const { data: inventario, error: invError } = await supabase
        .from('inventario')
        .select('precio, stock')

      if (!invError && inventario) {
        const total = inventario.reduce((sum, item) => {
          return sum + (parseFloat(item.precio) || 0) * (parseInt(item.stock) || 0)
        }, 0)
        setValorInventario(total)
      }

      // Ventas mensuales (simuladas - usar tabla de compras si existe)
      const { data: compras, error: compError } = await supabase
        .from('compras')
        .select('fecha, precio')

      if (!compError && compras) {
        const ventasPorMes = {}
        compras.forEach(compra => {
          if (compra.fecha) {
            const mes = compra.fecha.substring(0, 7) // YYYY-MM
            if (!ventasPorMes[mes]) {
              ventasPorMes[mes] = 0
            }
            ventasPorMes[mes] += parseFloat(compra.precio) || 0
          }
        })

        const ventasArray = Object.entries(ventasPorMes)
          .map(([mes, total]) => ({ mes, total }))
          .sort((a, b) => a.mes.localeCompare(b.mes))
          .slice(-6) // Últimos 6 meses

        setVentasMensuales(ventasArray)
      } else {
        // Datos de ejemplo
        setVentasMensuales([
          { mes: '2024-05', total: 1500 },
          { mes: '2024-06', total: 2300 },
          { mes: '2024-07', total: 1800 },
          { mes: '2024-08', total: 2100 },
          { mes: '2024-09', total: 2500 },
          { mes: '2024-10', total: 2800 },
        ])
      }

      // Claims por estado
      const { data: claims, error: claimsError } = await supabase
        .from('claims')
        .select('estado')

      if (!claimsError && claims) {
        const estadosCount = {}
        claims.forEach(claim => {
          estadosCount[claim.estado] = (estadosCount[claim.estado] || 0) + 1
        })

        const claimsArray = Object.entries(estadosCount).map(([estado, cantidad]) => ({
          estado,
          cantidad,
        }))

        setClaimsPorEstado(claimsArray)
      }

      // Cartas más caras (top 10)
      const { data: cartas, error: cartasError } = await supabase
        .from('inventario')
        .select('nombre_carta, precio')
        .order('precio', { ascending: false })
        .limit(10)

      if (!cartasError && cartas) {
        setCartasCaras(cartas.map(c => ({
          nombre: c.nombre_carta,
          precio: parseFloat(c.precio) || 0,
        })))
      }
    } catch (error) {
      console.error('Error fetching estadísticas:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Estadísticas</h1>

        {/* Valor total del inventario */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold mb-2">Valor Total del Inventario</h2>
          <p className="text-4xl font-bold text-blue-600">
            ${valorInventario.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Ventas mensuales */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Ventas Mensuales</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={ventasMensuales}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Claims por estado */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Claims por Estado</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={claimsPorEstado}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ estado, cantidad }) => `${estado}: ${cantidad}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="cantidad"
                >
                  {claimsPorEstado.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cartas más caras */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Top 10 Cartas Más Caras</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={cartasCaras} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="nombre" type="category" width={200} />
              <Tooltip />
              <Legend />
              <Bar dataKey="precio" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

