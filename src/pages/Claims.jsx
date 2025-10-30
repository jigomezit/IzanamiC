import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import LoadingSpinner from '../components/LoadingSpinner'

const ESTADOS = ['Sin Avisar', 'Avisado', 'Pago', 'Enviado']

export default function Claims() {
  const [claims, setClaims] = useState([])
  const [clientes, setClientes] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [clienteSearch, setClienteSearch] = useState('')
  const [filteredClientes, setFilteredClientes] = useState([])
  const [sortOrder, setSortOrder] = useState('none') // 'none', 'asc', 'desc'

  const [newClaims, setNewClaims] = useState([
    {
      nombre_carta: '',
      precio: '',
      cliente_nombre: '',
      cliente_id: null,
      estado: 'Sin Avisar',
      fecha: new Date().toISOString().split('T')[0],
    },
  ])

  useEffect(() => {
    fetchClaims()
    fetchClientes()
  }, [])

  useEffect(() => {
    if (clienteSearch) {
      const filtered = clientes.filter(c =>
        c.nombre?.toLowerCase().includes(clienteSearch.toLowerCase())
      )
      setFilteredClientes(filtered)
    } else {
      setFilteredClientes([])
    }
  }, [clienteSearch, clientes])

  const fetchClaims = async () => {
    try {
      const { data, error } = await supabase
        .from('claims')
        .select(`
          *,
          clientes:cliente_id (
            nombre
          )
        `)
      if (error) throw error
      setClaims(data || [])
    } catch (error) {
      console.error('Error fetching claims:', error)
      alert('Error al cargar los claims')
    } finally {
      setLoading(false)
    }
  }

  const fetchClientes = async () => {
    try {
      const { data, error } = await supabase.from('clientes').select('*').order('nombre')
      if (error) throw error
      setClientes(data || [])
    } catch (error) {
      console.error('Error fetching clientes:', error)
    }
  }

  const handleEstadoChange = async (claimId, newEstado) => {
    try {
      const { error } = await supabase
        .from('claims')
        .update({ estado: newEstado })
        .eq('id', claimId)
      if (error) throw error
      fetchClaims()
    } catch (error) {
      console.error('Error updating estado:', error)
      alert('Error al actualizar el estado')
    }
  }

  const handleAddClaimRow = () => {
    if (newClaims.length < 10) {
      setNewClaims([
        ...newClaims,
        {
          nombre_carta: '',
          precio: '',
          cliente_nombre: '',
          cliente_id: null,
          estado: 'Sin Avisar',
          fecha: new Date().toISOString().split('T')[0],
        },
      ])
    }
  }

  const handleRemoveClaimRow = (index) => {
    setNewClaims(newClaims.filter((_, i) => i !== index))
  }

  const handleClienteSelect = async (index, clienteNombre) => {
    let cliente = clientes.find(c => c.nombre === clienteNombre)
    
    if (!cliente) {
      // Crear cliente automáticamente
      try {
        const { data, error } = await supabase
          .from('clientes')
          .insert([{ nombre: clienteNombre }])
          .select()
          .single()
        if (error) throw error
        cliente = data
        await fetchClientes()
      } catch (error) {
        console.error('Error creating cliente:', error)
        alert('Error al crear el cliente')
        return
      }
    }

    const updated = [...newClaims]
    updated[index].cliente_nombre = clienteNombre
    updated[index].cliente_id = cliente.id
    setNewClaims(updated)
    setClienteSearch('')
  }

  const handleSaveClaims = async () => {
    try {
      const claimsToInsert = newClaims
        .filter(c => c.nombre_carta && c.cliente_id)
        .map(c => ({
          nombre_carta: c.nombre_carta,
          precio: parseFloat(c.precio) || 0,
          cliente_id: c.cliente_id,
          estado: c.estado,
          fecha: c.fecha,
        }))

      if (claimsToInsert.length === 0) {
        alert('Debe completar al menos un claim válido')
        return
      }

      const { error } = await supabase.from('claims').insert(claimsToInsert)
      if (error) throw error
      
      setShowModal(false)
      setNewClaims([
        {
          nombre_carta: '',
          precio: '',
          cliente_nombre: '',
          cliente_id: null,
          estado: 'Sin Avisar',
          fecha: new Date().toISOString().split('T')[0],
        },
      ])
      fetchClaims()
    } catch (error) {
      console.error('Error saving claims:', error)
      alert('Error al guardar los claims')
    }
  }

  const getSortedClaims = () => {
    let sorted = [...claims]
    
    if (sortOrder === 'none') return sorted

    sorted.sort((a, b) => {
      const nombreA = a.clientes?.nombre || ''
      const nombreB = b.clientes?.nombre || ''
      const comparison = nombreA.localeCompare(nombreB)
      return sortOrder === 'asc' ? comparison : -comparison
    })

    return sorted
  }

  const sortedClaims = getSortedClaims()

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Claims</h1>
          <div className="flex gap-4 items-center">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-3 py-2 border rounded-lg"
            >
              <option value="none">Sin ordenar</option>
              <option value="asc">Cliente A-Z</option>
              <option value="desc">Cliente Z-A</option>
            </select>
            <button
              onClick={() => setShowModal(true)}
              className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition"
            >
              ➕ Agregar Claims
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
                  <th className="px-4 py-3 text-left">Precio</th>
                  <th className="px-4 py-3 text-left">Cliente</th>
                  <th className="px-4 py-3 text-left">Estado</th>
                  <th className="px-4 py-3 text-left">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {sortedClaims.map((claim) => (
                  <tr key={claim.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{claim.nombre_carta}</td>
                    <td className="px-4 py-3">${claim.precio}</td>
                    <td className="px-4 py-3">{claim.clientes?.nombre || '-'}</td>
                    <td className="px-4 py-3">
                      <select
                        value={claim.estado}
                        onChange={(e) => handleEstadoChange(claim.id, e.target.value)}
                        className="px-2 py-1 border rounded"
                      >
                        {ESTADOS.map(estado => (
                          <option key={estado} value={estado}>{estado}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">{claim.fecha}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sortedClaims.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No hay claims registrados
              </div>
            )}
          </div>
        </div>

        {/* Modal para agregar múltiples claims */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-4xl shadow-xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">Agregar Claims (máximo 10)</h2>
              
              {newClaims.map((claim, index) => (
                <div key={index} className="border-b pb-4 mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold">Claim #{index + 1}</span>
                    {newClaims.length > 1 && (
                      <button
                        onClick={() => handleRemoveClaimRow(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Nombre Carta *</label>
                      <input
                        type="text"
                        value={claim.nombre_carta}
                        onChange={(e) => {
                          const updated = [...newClaims]
                          updated[index].nombre_carta = e.target.value
                          setNewClaims(updated)
                        }}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Precio *</label>
                      <input
                        type="number"
                        value={claim.precio}
                        onChange={(e) => {
                          const updated = [...newClaims]
                          updated[index].precio = e.target.value
                          setNewClaims(updated)
                        }}
                        step="0.01"
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div className="relative">
                      <label className="block text-sm font-medium mb-1">Cliente *</label>
                      <input
                        type="text"
                        value={claim.cliente_nombre}
                        onChange={(e) => {
                          const updated = [...newClaims]
                          updated[index].cliente_nombre = e.target.value
                          setNewClaims(updated)
                          setClienteSearch(e.target.value)
                        }}
                        className="w-full px-3 py-2 border rounded-lg"
                        placeholder="Buscar o crear cliente..."
                      />
                      {clienteSearch && filteredClientes.length > 0 && (
                        <div className="absolute z-10 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-40 overflow-y-auto">
                          {filteredClientes.map(cliente => (
                            <div
                              key={cliente.id}
                              onClick={() => handleClienteSelect(index, cliente.nombre)}
                              className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                            >
                              {cliente.nombre}
                            </div>
                          ))}
                        </div>
                      )}
                      {clienteSearch && filteredClientes.length === 0 && (
                        <div className="absolute z-10 w-full bg-white border rounded-lg shadow-lg mt-1">
                          <div
                            onClick={() => handleClienteSelect(index, clienteSearch)}
                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-blue-600"
                          >
                            Crear "{clienteSearch}"
                          </div>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Estado</label>
                      <select
                        value={claim.estado}
                        onChange={(e) => {
                          const updated = [...newClaims]
                          updated[index].estado = e.target.value
                          setNewClaims(updated)
                        }}
                        className="w-full px-3 py-2 border rounded-lg"
                      >
                        {ESTADOS.map(estado => (
                          <option key={estado} value={estado}>{estado}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Fecha</label>
                      <input
                        type="date"
                        value={claim.fecha}
                        onChange={(e) => {
                          const updated = [...newClaims]
                          updated[index].fecha = e.target.value
                          setNewClaims(updated)
                        }}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {newClaims.length < 10 && (
                <button
                  onClick={handleAddClaimRow}
                  className="mb-4 text-blue-600 hover:text-blue-800"
                >
                  ➕ Agregar otra fila
                </button>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSaveClaims}
                  className="flex-1 bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600 transition"
                >
                  Guardar Claims
                </button>
                <button
                  onClick={() => {
                    setShowModal(false)
                    setNewClaims([
                      {
                        nombre_carta: '',
                        precio: '',
                        cliente_nombre: '',
                        cliente_id: null,
                        estado: 'Sin Avisar',
                        fecha: new Date().toISOString().split('T')[0],
                      },
                    ])
                    setClienteSearch('')
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

