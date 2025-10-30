import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import LoadingSpinner from '../components/LoadingSpinner'
import EditableRow from '../components/EditableRow'

export default function Tiendas() {
  const [tiendas, setTiendas] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newTienda, setNewTienda] = useState({
    nombre: '',
    url: '',
    precio: '',
  })

  const tiendasPredefinidas = [
    { nombre: 'TCGRepublic', url: 'https://tcgrepublic.com', precio: '' },
    { nombre: 'Dorasuta', url: 'https://dorasuta.com', precio: '' },
    { nombre: 'eBay', url: 'https://ebay.com', precio: '' },
    { nombre: 'PriceCharting', url: 'https://pricecharting.com', precio: '' },
  ]

  useEffect(() => {
    fetchTiendas()
  }, [])

  const fetchTiendas = async () => {
    try {
      const { data, error } = await supabase.from('tiendas').select('*').order('nombre')
      if (error) throw error
      
      // Si no hay tiendas, inicializar con las predefinidas
      if (!data || data.length === 0) {
        const tiendasIniciales = tiendasPredefinidas.map(t => ({
          nombre: t.nombre,
          url: t.url,
          precio: t.precio || null,
        }))
        const { error: insertError } = await supabase.from('tiendas').insert(tiendasIniciales)
        if (insertError) throw insertError
        // Recargar después de insertar
        const { data: newData, error: newError } = await supabase.from('tiendas').select('*').order('nombre')
        if (newError) throw newError
        setTiendas(newData || [])
      } else {
        setTiendas(data || [])
      }
    } catch (error) {
      console.error('Error fetching tiendas:', error)
      alert('Error al cargar las tiendas')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async () => {
    if (!newTienda.nombre || !newTienda.url) {
      alert('El nombre y la URL son requeridos')
      return
    }
    try {
      const { error } = await supabase.from('tiendas').insert([newTienda])
      if (error) throw error
      setNewTienda({ nombre: '', url: '', precio: '' })
      setShowAddForm(false)
      fetchTiendas()
    } catch (error) {
      console.error('Error adding tienda:', error)
      alert('Error al agregar la tienda')
    }
  }

  const handleEdit = (id) => {
    setEditingId(id)
  }

  const handleSaveEdit = async (editedData) => {
    try {
      const { error } = await supabase
        .from('tiendas')
        .update(editedData)
        .eq('id', editedData.id)
      if (error) throw error
      setEditingId(null)
      fetchTiendas()
    } catch (error) {
      console.error('Error updating tienda:', error)
      alert('Error al actualizar la tienda')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta tienda?')) return
    try {
      const { error } = await supabase.from('tiendas').delete().eq('id', id)
      if (error) throw error
      fetchTiendas()
    } catch (error) {
      console.error('Error deleting tienda:', error)
      alert('Error al eliminar la tienda')
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Tiendas</h1>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition"
          >
            ➕ Agregar Tienda
          </button>
        </div>

        {/* Formulario de agregar */}
        {showAddForm && (
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <h2 className="text-xl font-bold mb-4">Nueva Tienda</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nombre *</label>
                <input
                  type="text"
                  value={newTienda.nombre}
                  onChange={(e) => setNewTienda({ ...newTienda, nombre: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Nombre de la tienda"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">URL *</label>
                <input
                  type="url"
                  value={newTienda.url}
                  onChange={(e) => setNewTienda({ ...newTienda, url: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="https://ejemplo.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Precio Referencia</label>
                <input
                  type="number"
                  value={newTienda.precio}
                  onChange={(e) => setNewTienda({ ...newTienda, precio: e.target.value })}
                  step="0.01"
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleAdd}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition"
              >
                Guardar
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false)
                  setNewTienda({ nombre: '', url: '', precio: '' })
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
                  <th className="px-4 py-3 text-left">Nombre</th>
                  <th className="px-4 py-3 text-left">URL</th>
                  <th className="px-4 py-3 text-left">Precio Referencia</th>
                  <th className="px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {tiendas.map((tienda) => (
                  editingId === tienda.id ? (
                    <EditableRow
                      key={tienda.id}
                      row={tienda}
                      columns={[
                        { key: 'nombre', editable: true },
                        { key: 'url', editable: true },
                        { key: 'precio', editable: true, type: 'number' },
                      ]}
                      onSave={handleSaveEdit}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <tr key={tienda.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 font-semibold">{tienda.nombre}</td>
                      <td className="px-4 py-3">
                        <a
                          href={tienda.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          {tienda.url}
                        </a>
                      </td>
                      <td className="px-4 py-3">
                        {tienda.precio ? `$${tienda.precio}` : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleEdit(tienda.id)}
                          className="text-blue-600 hover:text-blue-800 mr-3"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDelete(tienda.id)}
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
            {tiendas.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No hay tiendas registradas
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

