import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import LoadingSpinner from '../components/LoadingSpinner'
import EditableRow from '../components/EditableRow'

export default function Clientes() {
  const [clientes, setClientes] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newCliente, setNewCliente] = useState({
    nombre: '',
    whatsapp: '',
    direccion: '',
  })

  useEffect(() => {
    fetchClientes()
  }, [])

  const fetchClientes = async () => {
    try {
      const { data, error } = await supabase.from('clientes').select('*').order('nombre')
      if (error) throw error
      setClientes(data || [])
    } catch (error) {
      console.error('Error fetching clientes:', error)
      alert('Error al cargar los clientes')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async () => {
    if (!newCliente.nombre) {
      alert('El nombre es requerido')
      return
    }
    try {
      const { error } = await supabase.from('clientes').insert([newCliente])
      if (error) throw error
      setNewCliente({ nombre: '', whatsapp: '', direccion: '' })
      setShowAddForm(false)
      fetchClientes()
    } catch (error) {
      console.error('Error adding cliente:', error)
      alert('Error al agregar el cliente')
    }
  }

  const handleEdit = (id) => {
    setEditingId(id)
  }

  const handleSaveEdit = async (editedData) => {
    try {
      const { error } = await supabase
        .from('clientes')
        .update(editedData)
        .eq('id', editedData.id)
      if (error) throw error
      setEditingId(null)
      fetchClientes()
    } catch (error) {
      console.error('Error updating cliente:', error)
      alert('Error al actualizar el cliente')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este cliente?')) return
    try {
      const { error } = await supabase.from('clientes').delete().eq('id', id)
      if (error) throw error
      fetchClientes()
    } catch (error) {
      console.error('Error deleting cliente:', error)
      alert('Error al eliminar el cliente')
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Clientes</h1>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
          >
            ➕ Agregar Cliente
          </button>
        </div>

        {/* Formulario de agregar */}
        {showAddForm && (
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <h2 className="text-xl font-bold mb-4">Nuevo Cliente</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nombre *</label>
                <input
                  type="text"
                  value={newCliente.nombre}
                  onChange={(e) => setNewCliente({ ...newCliente, nombre: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Nombre completo"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">WhatsApp</label>
                <input
                  type="text"
                  value={newCliente.whatsapp}
                  onChange={(e) => setNewCliente({ ...newCliente, whatsapp: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="+54 9 11 1234-5678"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Dirección</label>
                <input
                  type="text"
                  value={newCliente.direccion}
                  onChange={(e) => setNewCliente({ ...newCliente, direccion: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Dirección completa"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleAdd}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
              >
                Guardar
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false)
                  setNewCliente({ nombre: '', whatsapp: '', direccion: '' })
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
                  <th className="px-4 py-3 text-left">WhatsApp</th>
                  <th className="px-4 py-3 text-left">Dirección</th>
                  <th className="px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((cliente) => (
                  editingId === cliente.id ? (
                    <EditableRow
                      key={cliente.id}
                      row={cliente}
                      columns={[
                        { key: 'nombre', editable: true },
                        { key: 'whatsapp', editable: true },
                        { key: 'direccion', editable: true },
                      ]}
                      onSave={handleSaveEdit}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <tr key={cliente.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">{cliente.nombre}</td>
                      <td className="px-4 py-3">{cliente.whatsapp || '-'}</td>
                      <td className="px-4 py-3">{cliente.direccion || '-'}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleEdit(cliente.id)}
                          className="text-blue-600 hover:text-blue-800 mr-3"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDelete(cliente.id)}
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
            {clientes.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No hay clientes registrados
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

