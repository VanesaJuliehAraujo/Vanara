'use client'

import { useState, FormEvent } from 'react'
import { useRouter }           from 'next/navigation'
import { Category, BabySize, Audience, EmbroideryType } from '@prisma/client'

const CATEGORY_LABELS: Record<Category, string> = {
  TOALLA:   'Toalla',
  ALMOHADA: 'Set Toallas',
  SABANA:   'Set Sábanas',
}

const AUDIENCE_LABELS: Record<Audience, string> = {
  BEBE:   'Niños / Bebé',
  ADULTO: 'Adultos',
  TODOS:  'Todos',
}

const SIZE_LABELS: Record<BabySize, string> = {
  SESGO: 'Sesgo',
}

type Variant = {
  id:    string
  size:  BabySize
  color: string
  price: number
}

type ProductData = {
  id?:          string
  name:         string
  description:  string
  material:     string
  measurements: string
  category:     Category
  audience:     Audience
  isVisible:    boolean
  variants:     Variant[]
}

type GalleryItemData = {
  id:            string
  imageUrl:      string
  embroideryType: EmbroideryType
  isVisible:     boolean
}

type Props = {
  initial?: ProductData & { galleryItems?: GalleryItemData[] }
}

const EMPTY_FORM: ProductData = {
  name: '', description: '', material: '', measurements: '',
  category: 'TOALLA', audience: 'BEBE', isVisible: true, variants: [],
}

export function ProductForm({ initial }: Props) {
  const router    = useRouter()
  const isEditing = !!initial?.id

  const [form,    setForm]    = useState<ProductData>(initial ?? EMPTY_FORM)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [success, setSuccess] = useState('')

  // Estado para nueva variante
  const [newVariant, setNewVariant] = useState({
    size: 'SESGO' as BabySize, color: '', price: '',
  })
  const [variantError, setVariantError] = useState('')

  // ── Guardar producto ────────────────────────────────────────────────────────
  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const { variants: _, measurements, ...rest } = form
      const productData = {
        ...rest,
        ...(measurements.trim() ? { measurements: measurements.trim() } : { measurements: null }),
      }

      if (isEditing) {
        const res = await fetch(`/api/admin/productos/${initial!.id}`, {
          method:  'PUT',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(productData),
        })
        if (!res.ok) throw new Error('Error al actualizar el producto')
        setSuccess('Producto actualizado.')
        router.refresh()
      } else {
        const res = await fetch('/api/admin/productos', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(productData),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Error al crear el producto')
        router.push(`/admin/productos/${data.data.product.id}`)
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  // ── Agregar variante ────────────────────────────────────────────────────────
  async function handleAddVariant() {
    setVariantError('')
    if (!newVariant.color.trim()) { setVariantError('El color es obligatorio'); return }
    const price = Number(newVariant.price)
    if (!price || price <= 0) { setVariantError('El precio debe ser mayor a 0'); return }

    if (!isEditing) { setVariantError('Guarda el producto primero antes de agregar variantes'); return }

    try {
      const res = await fetch(`/api/admin/productos/${initial!.id}/variantes`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ size: newVariant.size, color: newVariant.color.trim(), price }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Error al agregar variante')

      const v = data.data.variant
      setForm((f) => ({ ...f, variants: [...f.variants, { ...v, price: Number(v.price) }] }))
      setNewVariant({ size: 'SESGO', color: '', price: '' })
    } catch (e: unknown) {
      setVariantError(e instanceof Error ? e.message : 'Error desconocido')
    }
  }

  // ── Eliminar variante ───────────────────────────────────────────────────────
  async function handleDeleteVariant(variantId: string) {
    if (!confirm('¿Eliminar esta variante? Solo es posible si no tiene pedidos asociados.')) return
    if (!isEditing) return
    try {
      const res = await fetch(`/api/admin/productos/${initial!.id}/variantes/${variantId}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const data = await res.json()
        alert(data.error ?? 'No se pudo eliminar la variante')
        return
      }
      setForm((f) => ({ ...f, variants: f.variants.filter((v) => v.id !== variantId) }))
    } catch {
      alert('Error de conexión')
    }
  }

  // ── Fotos del producto ──────────────────────────────────────────────────────
  const [photos,       setPhotos]       = useState<GalleryItemData[]>(initial?.galleryItems ?? [])
  const [uploadingImg, setUploadingImg] = useState(false)
  const [imgError,     setImgError]     = useState('')
  const [newImgType,   setNewImgType]   = useState<EmbroideryType>('SOLO_DIBUJO')

  async function handleUploadPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !initial?.id) return
    setUploadingImg(true)
    setImgError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('embroideryType', newImgType)
      fd.append('productId', initial.id)
      const res  = await fetch('/api/admin/galeria', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Error al subir imagen')
      setPhotos((p) => [...p, data.data.item])
    } catch (err: unknown) {
      setImgError(err instanceof Error ? err.message : 'Error al subir')
    } finally {
      setUploadingImg(false)
      e.target.value = ''
    }
  }

  async function handleDeletePhoto(photoId: string) {
    if (!confirm('¿Eliminar esta foto?')) return
    try {
      const res = await fetch(`/api/admin/galeria/${photoId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setPhotos((p) => p.filter((ph) => ph.id !== photoId))
    } catch {
      alert('No se pudo eliminar la foto')
    }
  }

  const EMBROIDERY_LABELS: Record<EmbroideryType, string> = {
    SOLO_DIBUJO: 'Solo dibujo',
    SOLO_NOMBRE: 'Solo nombre',
    COMBINADO:   'Combinado',
  }

  const inputClass = 'w-full border border-[#ddd5f0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#b89fd4]'
  const labelClass = 'text-xs text-[#7c6aad] mb-1 block'

  return (
    <div className="space-y-6">

      {/* ── Datos del producto ─────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="font-semibold text-[#4a3570] mb-4">Información del producto</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div className="sm:col-span-2">
            <label className={labelClass}>Nombre</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Descripción</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Material</label>
            <input
              required
              value={form.material}
              onChange={(e) => setForm((f) => ({ ...f, material: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Medidas</label>
            <input
              value={form.measurements}
              onChange={(e) => setForm((f) => ({ ...f, measurements: e.target.value }))}
              placeholder="Ej: Cuna 50×70 cm | Camita 70×90 cm"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Categoría</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as Category }))}
              className={inputClass}
            >
              {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Para quién</label>
            <select
              value={form.audience}
              onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value as Audience }))}
              className={inputClass}
            >
              {(Object.keys(AUDIENCE_LABELS) as Audience[]).map((a) => (
                <option key={a} value={a}>{AUDIENCE_LABELS[a]}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 flex items-center gap-3">
            <input
              type="checkbox"
              id="isVisible"
              checked={form.isVisible}
              onChange={(e) => setForm((f) => ({ ...f, isVisible: e.target.checked }))}
              className="w-4 h-4 accent-[#4a3570]"
            />
            <label htmlFor="isVisible" className="text-sm text-[#4a3570]">
              Visible en la tienda
            </label>
          </div>
        </div>

        {error   && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-3">{error}</p>}
        {success && <p className="text-sm text-green-700 bg-green-50 px-3 py-2 rounded-lg mb-3">{success}</p>}

        <button
          type="submit"
          disabled={loading}
          className="bg-[#4a3570] text-white px-5 py-2 rounded-lg text-sm hover:bg-[#5a4080] transition-colors disabled:opacity-50"
        >
          {loading ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear producto'}
        </button>
      </form>

      {/* ── Variantes ─────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="font-semibold text-[#4a3570] mb-4">
          Variantes ({form.variants.length})
        </h3>

        {!isEditing && (
          <p className="text-xs text-[#7c6aad] mb-4">
            Guarda el producto primero para poder agregar variantes.
          </p>
        )}

        {/* Lista de variantes existentes */}
        {form.variants.length > 0 && (
          <div className="overflow-x-auto mb-4">
            <table className="w-full text-sm">
              <thead className="text-left text-[#7c6aad] border-b border-[#ddd5f0]">
                <tr>
                  <th className="pb-2 pr-4">Borde</th>
                  <th className="pb-2 pr-4">Color</th>
                  <th className="pb-2 pr-4">Precio</th>
                  <th className="pb-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ecf8]">
                {form.variants.map((v) => (
                  <tr key={v.id}>
                    <td className="py-2 pr-4">{SIZE_LABELS[v.size]}</td>
                    <td className="py-2 pr-4">{v.color}</td>
                    <td className="py-2 pr-4">
                      {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v.price)}
                    </td>
                    <td className="py-2">
                      <button
                        onClick={() => handleDeleteVariant(v.id)}
                        className="text-xs text-red-500 hover:text-red-700 transition-colors"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Agregar nueva variante */}
        {isEditing && (
          <div className="border-t border-[#f0ecf8] pt-4">
            <p className="text-xs font-medium text-[#4a3570] mb-3">Agregar variante</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-2">
              <div>
                <label className={labelClass}>Borde</label>
                <select
                  value={newVariant.size}
                  onChange={(e) => setNewVariant((v) => ({ ...v, size: e.target.value as BabySize }))}
                  className={inputClass}
                >
                  {(Object.keys(SIZE_LABELS) as BabySize[]).map((s) => (
                    <option key={s} value={s}>{SIZE_LABELS[s]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Color</label>
                <input
                  value={newVariant.color}
                  onChange={(e) => setNewVariant((v) => ({ ...v, color: e.target.value }))}
                  placeholder="Ej: Blanco"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Precio (COP)</label>
                <input
                  type="number"
                  min={0}
                  value={newVariant.price}
                  onChange={(e) => setNewVariant((v) => ({ ...v, price: e.target.value }))}
                  placeholder="Ej: 85000"
                  className={inputClass}
                />
              </div>
            </div>
            {variantError && (
              <p className="text-xs text-red-600 mb-2">{variantError}</p>
            )}
            <button
              onClick={handleAddVariant}
              className="border border-[#4a3570] text-[#4a3570] px-4 py-1.5 rounded-lg text-sm hover:bg-[#4a3570] hover:text-white transition-colors"
            >
              + Agregar variante
            </button>
          </div>
        )}
      </div>

      {/* ── Fotos del producto ─────────────────────────────────────────────── */}
      {isEditing && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-[#4a3570] mb-4">
            Fotos del producto ({photos.length})
          </h3>

          {/* Grid de fotos existentes */}
          {photos.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
              {photos.map((photo) => (
                <div key={photo.id} className="relative group aspect-square rounded-lg overflow-hidden border border-[#f0ecf8]">
                  <img
                    src={photo.imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                    <p className="text-white text-[10px] font-medium text-center px-1">
                      {EMBROIDERY_LABELS[photo.embroideryType]}
                    </p>
                    <button
                      onClick={() => handleDeletePhoto(photo.id)}
                      className="text-white bg-red-500 hover:bg-red-600 text-xs px-2 py-0.5 rounded transition-colors"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {photos.length === 0 && (
            <p className="text-xs text-[#b89fd4] mb-4">Sin fotos aún. Sube la primera imagen del producto.</p>
          )}

          {/* Subir nueva foto */}
          <div className="border-t border-[#f0ecf8] pt-4">
            <p className="text-xs font-medium text-[#4a3570] mb-3">Agregar foto</p>
            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <label className={labelClass}>Tipo de bordado</label>
                <select
                  value={newImgType}
                  onChange={(e) => setNewImgType(e.target.value as EmbroideryType)}
                  className="border border-[#ddd5f0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#b89fd4]"
                >
                  {(Object.keys(EMBROIDERY_LABELS) as EmbroideryType[]).map((t) => (
                    <option key={t} value={t}>{EMBROIDERY_LABELS[t]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Imagen</label>
                <label className={`flex items-center gap-2 cursor-pointer border border-[#4a3570] text-[#4a3570] rounded-lg px-4 py-2 text-sm hover:bg-[#4a3570] hover:text-white transition-colors ${uploadingImg ? 'opacity-50 pointer-events-none' : ''}`}>
                  {uploadingImg ? 'Subiendo...' : '+ Subir imagen'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadPhoto}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            {imgError && <p className="text-xs text-red-600 mt-2">{imgError}</p>}
          </div>
        </div>
      )}

      {!isEditing && (
        <p className="text-xs text-[#b89fd4] bg-white rounded-xl shadow-sm p-4">
          Guarda el producto primero para poder agregar fotos.
        </p>
      )}
    </div>
  )
}
