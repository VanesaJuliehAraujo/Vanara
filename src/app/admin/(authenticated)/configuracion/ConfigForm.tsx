'use client'

import { useState, FormEvent } from 'react'

type ConfigMeta = { label: string; description: string; suffix: string }

type Props = {
  config: Record<string, string>
  labels: Record<string, ConfigMeta>
}

export function ConfigForm({ config: initial, labels }: Props) {
  const [config,  setConfig]  = useState(initial)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const res = await fetch('/api/admin/configuracion', {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(config),
      })
      if (!res.ok) throw new Error('Error al guardar la configuración')
      setSuccess('Configuración guardada correctamente.')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-5">
      {Object.entries(labels).map(([key, meta]) => (
        <div key={key}>
          <div className="flex items-baseline justify-between mb-1">
            <label className="text-sm font-medium text-[#4a3570]">{meta.label}</label>
            <span className="text-xs text-[#7c6aad]">{meta.suffix}</span>
          </div>
          <p className="text-xs text-[#7c6aad] mb-2">{meta.description}</p>
          <input
            type="number"
            min={0}
            required
            value={config[key] ?? ''}
            onChange={(e) => setConfig((c) => ({ ...c, [key]: e.target.value }))}
            className="w-full border border-[#ddd5f0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#b89fd4]"
          />
        </div>
      ))}

      {error   && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
      {success && <p className="text-sm text-green-700 bg-green-50 px-3 py-2 rounded-lg">{success}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#4a3570] text-white py-2.5 rounded-xl font-medium hover:bg-[#5a4080] transition-colors disabled:opacity-50"
      >
        {loading ? 'Guardando...' : 'Guardar configuración'}
      </button>
    </form>
  )
}
