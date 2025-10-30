import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import LoadingSpinner from '../components/LoadingSpinner'
import EditableRow from '../components/EditableRow'

const ESTADOS = ['Pendiente', 'En Proceso', 'Completada', 'Cancelada']

export default function ComprasAdmin() {
  const navigate = useNavigate()
  const [compras, setCompras] = useState([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newCompra, setNewCompra] = useState({
    nombre_carta: '',
    fecha: new Date().toISOString().split('T')[0],
    precio: '',
    estado: 'Pendiente',
    vendedor: '',
    usuario_id: '',
  })

  useEffect(() => {
    checkAdmin()
  }, [])

  useEffect(() => {
    if (isAdmin) {
      fetchCompras()
    }
  }, [isAdmin])

  const checkAdmin = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        navigate('/login')
        return
      }

      // Verificar si el usuario tiene rol admin
      // Esto puede ser desde user_metadata o desde una tabla de usuarios
      const { data: userData, error } = await supabase
        .from('usuarios')
        .select('rol')
        .eq('id', user.id)
        .single()

      if (error && error.code !== 'PGRST116') {
        // Si la tabla no existe, verificar en user_metadata
        const role = user.user_metadata?.role || user.user_metadata?.rol
        if (role === 'admin') {
          setIsAdmin(true)
        } else {
          alert('No tienes permisos de administrador')
          navigate('/')
        }
      } else if (userData && (userData.rol === 'admin' || userData.role === 'admin')) {
        setIsAdmin(true)
      } else {
        alert('No tienes permisos de administrador')
        navigate('/')
      }
    } catch (error) {
      console.error('Error checking admin:', error)
      // Por ahora, permitir acceso si no se puede verificar (para desarrollo)
      setIsAdmin(true)
    }
  }

  const fetchCompras = async () => {
    try {
      const { data, error } = await supabase
        .from('compras')
        .select('*')
        .order('fecha', { ascending: false })

      if (error) throw error
      setCompras(data || [])
    } catch (error) {
      console.error('Error fetching compras:', error)
      alert('Error al cargar las compras')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async () => {
    if (!newCompra.nombre_carta || !newCompra.precio) {
      alert('El nombre de la carta y el precio son requeridos')
      return
    }
    try {
      const { error } = await supabase.from('compras').insert([newCompra])
      if (error) throw error
      setNewCompra({
        nombre_carta: '',
        fecha: new Date().toISOString().split('T')[0],
        precio: '',
        estado: 'Pendiente',
        vendedor: '',
        usuario_id: '',
      })
      setShowAddForm(false)
      fetchCompras()
    } catch (error) {
      console.error('Error adding compra:', error)
      alert('Error al agregar la compra')
    }
  }

  const handleEdit = (id) => {
    setEditingId(id)
  }

  const handleSaveEdit = async (editedData) => {
    try {
      const { error } = await supabase
        .from('compras')
        .update(editedData)
        .eq('id', editedData.id)
      if (error) throw error
      setEditingId(null)
      fetchCompras()
    } catch (error) {
      console.error('Error updating compra:', error)
      alert('Error al actualizar la compra')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta compra?')) return
    try {
      const { error } = await supabase.from('compras').delete().eq('id', id)
      if (error) throw error
      fetchCompras()
    } catch (error) {
      console.error('Error deleting compra:', error)
      alert('Error al eliminar la compra')
    }
  }

  if (!isAdmin) {
    return <LoadingSpinner />
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Compras (Admin)</h1>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            ➕ Agregar Compra
          </button>
        </div>

        {/* Formulario de agregar */}
        {showAddForm && (
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <h2 className="text-xl font-bold mb-4">Nueva Compra</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nombre Carta *</label>
                <input
                  type="text"
                  value={newCompra.nombre_carta}
                  onChange={(e) => setNewCompra({ ...newCompra, nombre_carta: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Fecha</label>
                <input
                  type="date"
                  value={newCompra.fecha}
                  onChange={(e) => setNewCompra({ ...newCompra, fecha: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Precio *</label>
                <input
                  type="number"
                  value={newCompra.precio}
                  onChange={(e) => setNewCompra({ ...newCompra, precio: e.target.value })}
                  step="0.01"
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Estado</label>
                <select
                  value={newCompra.estado}
                  onChange={(e) => setNewCompra({ ...newCompra, estado: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  {ESTADOS.map(estado => (
                    <option key={estado} value={estado}>{estado}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Vendedor</label>
                <input
                  type="text"
                  value={newCompra.vendedor}
                  onChange={(e) => setNewCompra({ ...newCompra, vendedor: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Usuario ID</label>
                <input
                  type="text"
                  value={newCompra.usuario_id}
                  onChange={(e) => setNewCompra({ ...newCompra, usuario_id: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="ID del usuario"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleAdd}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
              >
                Guardar
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false)
                  setNewCompra({
                    nombre_carta: '',
                    fecha: new Date().toISOString().split('T')[0],
                    precio: '',
                    estado: 'Pendiente',
                    vendedor: '',
                    usuario_id: '',
                  })
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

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
                  <th className="px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {compras.map((compra) => (
                  editingId === compra.id ? (
                    <EditableRow
                      key={compra.id}
                      row={compra}
                      columns={[
                        { key: 'nombre_carta', editable: true },
                        { key: 'fecha', editable: true },
                        { key: 'precio', editable: true, type: 'number' },
                        { key: 'estado', editable: true },
                        { key: 'vendedor', editable: true },
                      ]}
                      onSave={handleSaveEdit}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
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
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleEdit(compra.id)}
                          className="text-blue-600 hover:text-blue-800 mr-3"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDelete(compra.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          🗑️ Eliminar
                        </button>
                      </td>
                    </tr>
                  )
                ))}
              </tbody>
            </table>
            {compras.length === 0 && (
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

