'use client'

import { useState, useMemo } from 'react'

type ShippingRate = {
  id:           string
  department:   string
  city:         string
  cost:         number
  deliveryDays: number
}

function formatCOP(n: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)
}

export function EnviosClient({ rates: initial }: { rates: ShippingRate[] }) {
  const [rates,    setRates]    = useState(initial)
  const [search,   setSearch]   = useState('')
  const [editId,   setEditId]   = useState<string | null>(null)
  const [editCost, setEditCost] = useState('')
  const [editDays, setEditDays] = useState('')
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState('')

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return q
      ? rates.filter(r => r.city.toLowerCase().includes(q) || r.department.toLowerCase().includes(q))
      : rates
  }, [rates, search])

  const grouped = useMemo(() => {
    const map = new Map<string, ShippingRate[]>()
    for (const r of filtered) {
      if (!map.has(r.department)) map.set(r.department, [])
      map.get(r.department)!.push(r)
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b))
  }, [filtered])

  function startEdit(r: ShippingRate) {
    setEditId(r.id)
    setEditCost(String(r.cost))
    setEditDays(String(r.deliveryDays))
    setError('')
  }

  function cancelEdit() {
    setEditId(null)
    setError('')
  }

  async function saveEdit(id: string) {
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/envios/${id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ cost: Number(editCost), deliveryDays: Number(editDays) }),
      })
      if (!res.ok) throw new Error('Error al guardar')
      const { data } = await res.json()
      setRates(prev => prev.map(r => r.id === id ? { ...r, cost: data.cost, deliveryDays: data.deliveryDays } : r))
      setEditId(null)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      {/* Barra de búsqueda */}
      <div className="mb-4 flex items-center gap-3">
        <input
          type="text"
          placeholder="Buscar departamento o municipio..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 border border-[#ddd5f0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#b89fd4]"
        />
        <span className="text-xs text-[#7c6aad] whitespace-nowrap">
          {filtered.length} municipios
        </span>
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-4">{error}</p>}

      {/* Tabla agrupada por departamento */}
      <div className="space-y-4">
        {grouped.map(([dept, cities]) => (
          <div key={dept} className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="bg-[#4a3570] px-4 py-2 flex items-center justify-between">
              <span className="text-white font-semibold text-sm">{dept}</span>
              <span className="text-[#b89fd4] text-xs">{cities.length} municipios</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#ede8f8] text-[#7c6aad] text-xs">
                  <th className="text-left px-4 py-2 font-medium">Municipio</th>
                  <th className="text-right px-4 py-2 font-medium">Costo</th>
                  <th className="text-right px-4 py-2 font-medium">Días</th>
                  <th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody>
                {cities.map(r => (
                  <tr key={r.id} className="border-b border-[#f4f1fb] last:border-0 hover:bg-[#faf8fd]">
                    <td className="px-4 py-2 text-[#4a3570]">{r.city}</td>

                    {editId === r.id ? (
                      <>
                        <td className="px-4 py-2 text-right">
                          <input
                            type="number"
                            min={0}
                            value={editCost}
                            onChange={e => setEditCost(e.target.value)}
                            className="w-28 border border-[#ddd5f0] rounded px-2 py-1 text-right text-sm focus:outline-none focus:ring-1 focus:ring-[#b89fd4]"
                          />
                        </td>
                        <td className="px-4 py-2 text-right">
                          <input
                            type="number"
                            min={1}
                            value={editDays}
                            onChange={e => setEditDays(e.target.value)}
                            className="w-16 border border-[#ddd5f0] rounded px-2 py-1 text-right text-sm focus:outline-none focus:ring-1 focus:ring-[#b89fd4]"
                          />
                        </td>
                        <td className="px-4 py-2 text-right">
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => saveEdit(r.id)}
                              disabled={saving}
                              className="text-xs bg-[#4a3570] text-white px-3 py-1 rounded-md hover:bg-[#5a4080] disabled:opacity-50"
                            >
                              {saving ? '...' : 'Guardar'}
                            </button>
                            <button
                              onClick={cancelEdit}
                              disabled={saving}
                              className="text-xs text-[#7c6aad] px-2 py-1 rounded-md hover:bg-[#ede8f8]"
                            >
                              Cancelar
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-2 text-right text-[#4a3570]">{formatCOP(r.cost)}</td>
                        <td className="px-4 py-2 text-right text-[#7c6aad]">{r.deliveryDays}d</td>
                        <td className="px-4 py-2 text-right">
                          <button
                            onClick={() => startEdit(r)}
                            className="text-xs text-[#7c6aad] hover:text-[#4a3570] px-2 py-1 rounded hover:bg-[#ede8f8]"
                          >
                            Editar
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      {grouped.length === 0 && (
        <p className="text-sm text-[#7c6aad] text-center py-12">No se encontraron resultados.</p>
      )}
    </div>
  )
}
