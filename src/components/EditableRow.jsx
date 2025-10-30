import { useState } from 'react'

export default function EditableRow({ row, columns, onSave, onCancel }) {
  const [editedData, setEditedData] = useState({ ...row })

  const handleChange = (field, value) => {
    setEditedData({ ...editedData, [field]: value })
  }

  const handleSave = () => {
    onSave(editedData)
  }

  return (
    <tr className="bg-blue-50">
      {columns.map((col) => (
        <td key={col.key} className="px-4 py-2">
          {col.editable ? (
            <input
              type={col.type || 'text'}
              value={editedData[col.key] || ''}
              onChange={(e) => handleChange(col.key, e.target.value)}
              className="w-full px-2 py-1 border rounded"
            />
          ) : (
            <span>{editedData[col.key]}</span>
          )}
        </td>
      ))}
      <td className="px-4 py-2">
        <button
          onClick={handleSave}
          className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 mr-2"
        >
          Guardar
        </button>
        <button
          onClick={onCancel}
          className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Cancelar
        </button>
      </td>
    </tr>
  )
}

