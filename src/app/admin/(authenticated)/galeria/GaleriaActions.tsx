'use client'

import { useState, useRef }  from 'react'
import { useRouter }         from 'next/navigation'
import Image                 from 'next/image'
import { EmbroideryType }    from '@prisma/client'

const EMBROIDERY_LABELS: Record<EmbroideryType, string> = {
  SOLO_DIBUJO: 'Solo dibujo',
  SOLO_NOMBRE: 'Solo nombre',
  COMBINADO:   'Combinado',
}

type GalleryItem = {
  id:            string
  imageUrl:      string
  embroideryType: EmbroideryType
  isVisible:     boolean
  createdAt:     Date
  product:       { id: string; name: string } | null
}

type Product = { id: string; name: string }

type Props = {
  items:    GalleryItem[]
  products: Product[]
}

export function GaleriaActions({ items: initialItems, products }: Props) {
  const router           = useRouter()
  const fileInputRef     = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState(initialItems)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  // Estado del formulario de subida
  const [uploadForm, setUploadForm] = useState({
    embroideryType: 'SOLO_NOMBRE' as EmbroideryType,
    productId:      '',
  })

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError('')

    try {
      const formData = new FormData()
      formData.append('file',           file)
      formData.append('embroideryType', uploadForm.embroideryType)
      if (uploadForm.productId) formData.append('productId', uploadForm.productId)

      const res  = await fetch('/api/admin/galeria', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Error al subir imagen')

      router.refresh()
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function toggleVisibility(id: string) {
    try {
      const res = await fetch(`/api/admin/galeria/${id}`, { method: 'PATCH' })
      if (!res.ok) return
      setItems((prev) => prev.map((item) =>
        item.id === id ? { ...item, isVisible: !item.isVisible } : item
      ))
    } catch { /* silencioso */ }
  }

  async function deleteItem(id: string) {
    if (!confirm('¿Eliminar esta imagen? Se borrará de Cloudinary y no se puede recuperar.')) return
    try {
      const res = await fetch(`/api/admin/galeria/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        alert(data.error ?? 'Error al eliminar')
        return
      }
      setItems((prev) => prev.filter((item) => item.id !== id))
    } catch { alert('Error de conexión') }
  }

  const selectClass = 'border border-[#ddd5f0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#b89fd4]'

  return (
    <div className="space-y-6">

      {/* ── Subir imagen ────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="font-semibold text-[#4a3570] mb-4">Subir nueva imagen</h3>

        <div className="flex flex-wrap gap-4 mb-4">
          <div>
            <label className="text-xs text-[#7c6aad] mb-1 block">Tipo de bordado</label>
            <select
              value={uploadForm.embroideryType}
              onChange={(e) => setUploadForm((f) => ({ ...f, embroideryType: e.target.value as EmbroideryType }))}
              className={selectClass}
            >
              {(Object.keys(EMBROIDERY_LABELS) as EmbroideryType[]).map((t) => (
                <option key={t} value={t}>{EMBROIDERY_LABELS[t]}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-[#7c6aad] mb-1 block">Producto (opcional)</label>
            <select
              value={uploadForm.productId}
              onChange={(e) => setUploadForm((f) => ({ ...f, productId: e.target.value }))}
              className={selectClass}
            >
              <option value="">Sin producto</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            disabled={uploading}
            className="text-sm text-[#7c6aad] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-[#4a3570] file:text-white hover:file:bg-[#5a4080] file:cursor-pointer disabled:opacity-50"
          />
          {uploading && <span className="text-sm text-[#7c6aad]">Subiendo...</span>}
        </div>

        {uploadError && (
          <p className="text-sm text-red-600 mt-2">{uploadError}</p>
        )}
      </div>

      {/* ── Galería ──────────────────────────────────────────────────────────── */}
      {items.length === 0 ? (
        <div className="text-center py-16 text-[#7c6aad]">
          No hay imágenes aún. Sube la primera arriba.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-xl overflow-hidden shadow-sm border-2 transition-colors ${
                item.isVisible ? 'border-transparent' : 'border-gray-300 opacity-60'
              }`}
            >
              <div className="relative aspect-square">
                <Image
                  src={item.imageUrl}
                  alt={EMBROIDERY_LABELS[item.embroideryType]}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 50vw, 25vw"
                />
              </div>

              <div className="p-3">
                <p className="text-xs font-medium text-[#4a3570] mb-0.5">
                  {EMBROIDERY_LABELS[item.embroideryType]}
                </p>
                {item.product && (
                  <p className="text-xs text-[#7c6aad] mb-2">{item.product.name}</p>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => toggleVisibility(item.id)}
                    className="flex-1 text-xs border border-[#ddd5f0] rounded py-1 hover:border-[#4a3570] transition-colors text-[#7c6aad]"
                  >
                    {item.isVisible ? 'Ocultar' : 'Mostrar'}
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="text-xs text-red-500 hover:text-red-700 px-2"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
