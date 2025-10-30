import { useState } from 'react'

export default function AddCardModal({ isOpen, onClose, onSave }) {
  const [formData, setFormData] = useState({
    nombre_carta: '',
    expansion: '',
    rareza: '',
    precio: '',
    stock: '',
    id_imagen: '',
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
    setFormData({
      nombre_carta: '',
      expansion: '',
      rareza: '',
      precio: '',
      stock: '',
      id_imagen: '',
    })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
        <h2 className="text-2xl font-bold mb-4">Agregar Carta</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre de la Carta</label>
            <input
              type="text"
              name="nombre_carta"
              value={formData.nombre_carta}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Expansión</label>
            <input
              type="text"
              name="expansion"
              value={formData.expansion}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Rareza</label>
            <select
              name="rareza"
              value={formData.rareza}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="">Seleccionar...</option>
              <option value="Común">Común</option>
              <option value="Poco Común">Poco Común</option>
              <option value="Rara">Rara</option>
              <option value="Rara Holo">Rara Holo</option>
              <option value="Ultra Rara">Ultra Rara</option>
              <option value="Rara Secreta">Rara Secreta</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Precio</label>
            <input
              type="number"
              name="precio"
              value={formData.precio}
              onChange={handleChange}
              required
              step="0.01"
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stock</label>
            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              required
              min="0"
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">ID de Imagen</label>
            <input
              type="text"
              name="id_imagen"
              value={formData.id_imagen}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Guardar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

