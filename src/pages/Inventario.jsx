import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import AddCardModal from '../components/AddCardModal'
import EditableRow from '../components/EditableRow'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Inventario() {
  const [cartas, setCartas] = useState([])
  const [filteredCartas, setFilteredCartas] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [hoveredImage, setHoveredImage] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 40

  // Filtros
  const [filtroNombre, setFiltroNombre] = useState('')
  const [filtroExpansion, setFiltroExpansion] = useState('')
  const [filtroRareza, setFiltroRareza] = useState([])
  const [expansiones, setExpansiones] = useState([])

  useEffect(() => {
    fetchCartas()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [cartas, filtroNombre, filtroExpansion, filtroRareza])

  const fetchCartas = async () => {
    try {
      const { data, error } = await supabase.from('inventario').select('*').order('nombre_carta')
      if (error) throw error
      setCartas(data || [])
      setFilteredCartas(data || [])
      
      // Extraer expansiones únicas
      const uniqueExpansions = [...new Set((data || []).map(c => c.expansion))].filter(Boolean)
      setExpansiones(uniqueExpansions)
    } catch (error) {
      console.error('Error fetching cartas:', error)
      alert('Error al cargar el inventario')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...cartas]

    if (filtroNombre) {
      filtered = filtered.filter(c =>
        c.nombre_carta?.toLowerCase().includes(filtroNombre.toLowerCase())
      )
    }

    if (filtroExpansion) {
      filtered = filtered.filter(c => c.expansion === filtroExpansion)
    }

    if (filtroRareza.length > 0) {
      filtered = filtered.filter(c => filtroRareza.includes(c.rareza))
    }

    setFilteredCartas(filtered)
    setCurrentPage(1)
  }

  const handleAddCard = async (formData) => {
    try {
      const { error } = await supabase.from('inventario').insert([formData])
      if (error) throw error
      fetchCartas()
    } catch (error) {
      console.error('Error adding card:', error)
      alert('Error al agregar la carta')
    }
  }

  const handleEdit = (id) => {
    setEditingId(id)
  }

  const handleSaveEdit = async (editedData) => {
    try {
      const { error } = await supabase
        .from('inventario')
        .update(editedData)
        .eq('id', editedData.id)
      if (error) throw error
      setEditingId(null)
      fetchCartas()
    } catch (error) {
      console.error('Error updating card:', error)
      alert('Error al actualizar la carta')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta carta?')) return
    try {
      const { error } = await supabase.from('inventario').delete().eq('id', id)
      if (error) throw error
      fetchCartas()
    } catch (error) {
      console.error('Error deleting card:', error)
      alert('Error al eliminar la carta')
    }
  }

  const toggleRarezaFilter = (rareza) => {
    setFiltroRareza(prev =>
      prev.includes(rareza)
        ? prev.filter(r => r !== rareza)
        : [...prev, rareza]
    )
  }

  const paginatedCartas = filteredCartas.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )
  const totalPages = Math.ceil(filteredCartas.length / itemsPerPage)

  const rarezas = ['Común', 'Poco Común', 'Rara', 'Rara Holo', 'Ultra Rara', 'Rara Secreta']

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Inventario</h1>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            ➕ Agregar Carta
          </button>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre</label>
              <input
                type="text"
                value={filtroNombre}
                onChange={(e) => setFiltroNombre(e.target.value)}
                placeholder="Buscar por nombre..."
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Expansión</label>
              <select
                value={filtroExpansion}
                onChange={(e) => setFiltroExpansion(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="">Todas</option>
                {expansiones.map(exp => (
                  <option key={exp} value={exp}>{exp}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Rareza</label>
              <div className="flex flex-wrap gap-2">
                {rarezas.map(rareza => (
                  <label key={rareza} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filtroRareza.includes(rareza)}
                      onChange={() => toggleRarezaFilter(rareza)}
                      className="mr-1"
                    />
                    <span className="text-sm">{rareza}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Imagen al hacer hover */}
        {hoveredImage && (
          <div className="mb-4 flex justify-center">
            <img
              src={hoveredImage}
              alt="Preview"
              className="max-w-xs rounded-lg shadow-md"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/300x420?text=Sin+Imagen'
              }}
            />
          </div>
        )}

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left">Nombre</th>
                  <th className="px-4 py-3 text-left">Expansión</th>
                  <th className="px-4 py-3 text-left">Rareza</th>
                  <th className="px-4 py-3 text-left">Precio</th>
                  <th className="px-4 py-3 text-left">Stock</th>
                  <th className="px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCartas.map((carta) => (
                  editingId === carta.id ? (
                    <EditableRow
                      key={carta.id}
                      row={carta}
                      columns={[
                        { key: 'nombre_carta', editable: true },
                        { key: 'expansion', editable: true },
                        { key: 'rareza', editable: true },
                        { key: 'precio', editable: true, type: 'number' },
                        { key: 'stock', editable: true, type: 'number' },
                      ]}
                      onSave={handleSaveEdit}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <tr key={carta.id} className="border-b hover:bg-gray-50">
                      <td
                        className="px-4 py-3"
                        onMouseEnter={() => carta.id_imagen && setHoveredImage(carta.id_imagen)}
                        onMouseLeave={() => setHoveredImage(null)}
                      >
                        {carta.nombre_carta}
                      </td>
                      <td className="px-4 py-3">{carta.expansion}</td>
                      <td className="px-4 py-3">{carta.rareza}</td>
                      <td className="px-4 py-3">${carta.precio}</td>
                      <td className="px-4 py-3">{carta.stock}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleEdit(carta.id)}
                          className="text-blue-600 hover:text-blue-800 mr-3"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDelete(carta.id)}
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
          </div>
        </div>

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-gray-200 rounded-lg disabled:opacity-50"
            >
              Anterior
            </button>
            <span className="px-4 py-2">
              Página {currentPage} de {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-gray-200 rounded-lg disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        )}

        <AddCardModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSave={handleAddCard}
        />
      </div>
    </div>
  )
}

