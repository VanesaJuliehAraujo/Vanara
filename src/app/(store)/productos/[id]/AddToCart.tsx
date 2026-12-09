'use client'

import { useState }                    from 'react'
import { useRouter }                   from 'next/navigation'
import { EmbroideryType, Category }    from '@prisma/client'
import { useCartStore }                from '@/lib/store/cart.store'
import { BabySize }                    from '@prisma/client'

type Variant = {
  id:    string
  size:  BabySize
  color: string
  price: number
}

type Props = {
  productId:       string
  productName:     string
  variants:        Variant[]
  preparationDays: number
  category:        Category
}

const EMBROIDERY_LABELS: Record<EmbroideryType, string> = {
  SOLO_DIBUJO: 'Solo dibujo',
  SOLO_NOMBRE: 'Solo nombre',
  COMBINADO:   'Dibujo + nombre',
}
const BORDER_COLORS: { name: string; hex: string }[] = [
  { name: 'Crema',       hex: '#f5e6c8' },
  { name: 'Rosado',      hex: '#f4a0b5' },
  { name: 'Azul cielo',  hex: '#90c4e4' },
  { name: 'Verde menta', hex: '#98d4b4' },
  { name: 'Lila',        hex: '#b89fd4' },
  { name: 'Melocotón',   hex: '#f7c5a0' },
  { name: 'Estampado',   hex: '#e8d5c4' },
]

const MAX_CHARS = Number(process.env.NEXT_PUBLIC_EMBROIDERY_MAX_CHARS ?? 20)

function formatCOP(n: number) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency', currency: 'COP', maximumFractionDigits: 0,
  }).format(n)
}

export function AddToCart({ productId, productName, variants, preparationDays, category }: Props) {
  const addItem = useCartStore((s) => s.addItem)
  const router  = useRouter()

  const [selectedVariantId, setSelectedVariantId] = useState<string>(variants[0]?.id ?? '')
  const [embroideryType,    setEmbroideryType]    = useState<EmbroideryType>('SOLO_NOMBRE')
  const [personalizacion,   setPersonalizacion]   = useState('')
  const [borderColor,       setBorderColor]       = useState('Crema')
  const [customColor,       setCustomColor]       = useState('')
  const [sabanaColor,       setSabanaColor]       = useState('')
  const [added,             setAdded]             = useState(false)

  const COMBINADO_SURCHARGE = 10000

  const selectedVariant = variants.find((v) => v.id === selectedVariantId)
  const colores         = [...new Set(variants.map((v) => v.color))]
  const selectedColor   = selectedVariant?.color ?? ''
  const displayPrice    = selectedVariant
    ? selectedVariant.price + (embroideryType === 'COMBINADO' ? COMBINADO_SURCHARGE : 0)
    : null

  function selectColor(color: string) {
    const v = variants.find((v) => v.color === color)
    if (v) setSelectedVariantId(v.id)
  }

  function handleAddToCart() {
    if (!selectedVariant) return

    const cartItemId = [productId, selectedVariantId, embroideryType, personalizacion, borderColor, sabanaColor].join('|')

    addItem({
      cartItemId,
      productId,
      variantId:       selectedVariantId,
      productName,
      variantSize:     selectedVariant.size,
      variantColor:    selectedVariant.color,
      price:           displayPrice ?? selectedVariant.price,
      embroideryType,
      embroideryText:  embroideryType !== 'SOLO_DIBUJO' ? personalizacion || undefined : undefined,
      embroideryColor: borderColor === 'Otro' ? customColor : borderColor,
      sabanaColor:     category === 'SABANA' ? sabanaColor || undefined : undefined,
    })

    setAdded(true)
  }

  return (
    <div className="space-y-6">

      {/* ── Opciones de bordado ── */}
      <div>
        <p className="text-sm font-semibold text-[#4a3570] mb-2">Tipo de bordado</p>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(EMBROIDERY_LABELS) as EmbroideryType[]).map((type) => (
            <button
              key={type}
              onClick={() => setEmbroideryType(type)}
              className={`py-3 px-2 rounded-xl text-xs border-2 text-center transition-all leading-tight ${
                embroideryType === type
                  ? 'bg-[#4a3570] text-white border-[#4a3570] shadow-sm'
                  : 'border-[#e8e0f4] text-[#7c6aad] hover:border-[#b89fd4] bg-white'
              }`}
            >
              {EMBROIDERY_LABELS[type]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Color del producto ── */}
      {colores.length > 1 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-[#4a3570]">Color</p>
            <p className="text-xs text-[#b89fd4]">{selectedColor}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {colores.map((color) => (
              <button
                key={color}
                onClick={() => selectColor(color)}
                className={`px-4 py-2 rounded-xl text-sm border-2 transition-all ${
                  selectedColor === color
                    ? 'bg-[#4a3570] text-white border-[#4a3570] shadow-sm'
                    : 'border-[#e8e0f4] text-[#7c6aad] hover:border-[#b89fd4] bg-white'
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Personalización ── */}
      {embroideryType !== 'SOLO_DIBUJO' && (
        <div>
          <label className="text-sm font-semibold text-[#4a3570] mb-2 block">
            ¿Qué deseas bordar?
          </label>
          <input
            type="text"
            value={personalizacion}
            onChange={(e) => setPersonalizacion(e.target.value.slice(0, MAX_CHARS))}
            placeholder="Nombre, fecha, frase corta…"
            className="w-full border-2 border-[#e8e0f4] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#b89fd4] transition-colors"
          />
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex-1 h-1 bg-[#f0ecf8] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#b89fd4] rounded-full transition-all"
                style={{ width: `${(personalizacion.length / MAX_CHARS) * 100}%` }}
              />
            </div>
            <p className="text-xs text-[#b89fd4] shrink-0">{personalizacion.length}/{MAX_CHARS}</p>
          </div>
        </div>
      )}

      {/* ── Color sábana (solo sets sábanas) ── */}
      {category === 'SABANA' && (
        <div>
          <label className="text-sm font-semibold text-[#4a3570] mb-2 block">
            Color sábana
          </label>
          <input
            type="text"
            value={sabanaColor}
            onChange={(e) => setSabanaColor(e.target.value)}
            placeholder="Ej: Blanco, Crema, Rosado…"
            className="w-full border-2 border-[#e8e0f4] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#b89fd4] transition-colors"
          />
        </div>
      )}

      {/* ── Color del borde ── */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-[#4a3570]">Color del borde</p>
          <p className="text-xs text-[#b89fd4]">{borderColor === 'Otro' ? customColor || 'Otro' : borderColor}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {BORDER_COLORS.map(({ name, hex }) => (
            <button
              key={name}
              title={name}
              onClick={() => setBorderColor(name)}
              className={`w-8 h-8 rounded-full border-2 transition-all ${
                borderColor === name
                  ? 'border-[#4a3570] scale-110 shadow-md'
                  : 'border-white hover:border-[#b89fd4] shadow-sm'
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
          {/* Opción Otro */}
          <button
            title="Otro color"
            onClick={() => setBorderColor('Otro')}
            className={`w-8 h-8 rounded-full border-2 transition-all text-[10px] font-bold ${
              borderColor === 'Otro'
                ? 'border-[#4a3570] scale-110 shadow-md bg-[#f4f1fb] text-[#4a3570]'
                : 'border-[#e8e0f4] text-[#b89fd4] hover:border-[#b89fd4] bg-white'
            }`}
          >
            +
          </button>
        </div>
        {borderColor === 'Otro' && (
          <input
            type="text"
            value={customColor}
            onChange={(e) => setCustomColor(e.target.value)}
            placeholder="Escribe el color que deseas…"
            className="mt-2 w-full border-2 border-[#e8e0f4] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#b89fd4] transition-colors"
          />
        )}
      </div>

      {/* ── Precio + botón ── */}
      <div className="pt-2 border-t border-[#f0ecf8]">
        {displayPrice !== null && (
          <div className="flex items-baseline justify-between mb-4">
            <p className="text-xs text-[#b89fd4]">Precio</p>
            <p className="text-3xl font-bold text-[#4a3570]">{formatCOP(displayPrice)}</p>
          </div>
        )}

        <button
          onClick={handleAddToCart}
          disabled={!selectedVariant}
          className={`w-full py-4 rounded-2xl font-semibold text-sm active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm hover:shadow-md ${
            added
              ? 'bg-emerald-600 text-white'
              : 'bg-[#4a3570] text-[#f2eefb] hover:bg-[#5a4080]'
          }`}
        >
          {added ? '¡Agregado al carrito! ✓' : 'Agregar al carrito →'}
        </button>

        {added && (
          <button
            onClick={() => router.push('/checkout')}
            className="w-full mt-2 border-2 border-[#4a3570] text-[#4a3570] py-3 rounded-2xl font-semibold text-sm hover:bg-[#4a3570] hover:text-white transition-all"
          >
            Ir al checkout →
          </button>
        )}

        <p className="text-xs text-center text-[#b89fd4] mt-3">
          {preparationDays} días de producción + envío a tu ciudad
        </p>

        <a
          href={`https://wa.me/573024469077?text=${encodeURIComponent('Hola! Tengo una pregunta sobre la personalización de un producto 😊')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 w-full flex items-center justify-center gap-2 border-2 border-[#25D366] text-[#25D366] py-3 rounded-2xl text-sm font-semibold hover:bg-[#25D366] hover:text-white transition-all"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.533 5.862L.057 23.428a.75.75 0 0 0 .916.916l5.566-1.476A11.953 11.953 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.95 0-3.78-.53-5.35-1.45l-.38-.22-3.95 1.04 1.06-3.84-.25-.4A9.956 9.956 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
          </svg>
          Consultar personalización
        </a>
      </div>
    </div>
  )
}
