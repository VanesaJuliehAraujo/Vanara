'use client'

import { Suspense, useState, FormEvent, useEffect } from 'react'
import { useSearchParams }                 from 'next/navigation'
import Link                                from 'next/link'

type OrderStatus = 'PENDIENTE' | 'PAGADO' | 'EN_PRODUCCION' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO'

type OrderItem = {
  productName:     string
  variantSize:     string
  variantColor:    string
  quantity:        number
  price:           number
  embroideryType:  string
  embroideryText?: string
  embroideryColor: string
}

type TrackingData = {
  orderNumber:    string
  status:         OrderStatus
  statusLabel:    string
  customerName:   string
  createdAt:      string
  total:          number
  tracking?: {
    company:        string
    trackingNumber: string
  }
  items:          OrderItem[]
}

const STATUS_STEPS: OrderStatus[] = [
  'PENDIENTE', 'PAGADO', 'EN_PRODUCCION', 'ENVIADO', 'ENTREGADO',
]

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDIENTE:      'Esperando pago',
  PAGADO:         'Pago confirmado',
  EN_PRODUCCION:  'En producción',
  ENVIADO:        'Enviado',
  ENTREGADO:      'Entregado',
  CANCELADO:      'Cancelado',
}

function formatCOP(n: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)
}

function SeguimientoContent() {
  const searchParams = useSearchParams()

  const [form, setForm] = useState({
    orderNumber: searchParams.get('orderNumber') ?? '',
    email:       searchParams.get('email')       ?? '',
  })
  const [order,   setOrder]   = useState<TrackingData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  // Auto-search if URL params are present
  useEffect(() => {
    if (form.orderNumber && form.email) {
      doSearch()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function doSearch() {
    setLoading(true)
    setError('')
    setOrder(null)

    try {
      const params = new URLSearchParams({ orderNumber: form.orderNumber, customerEmail: form.email })
      const res    = await fetch(`/api/pedidos/estado?${params}`)
      const data   = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'No se encontró el pedido.')
      } else {
        setOrder(data.data)
      }
    } catch {
      setError('Error de conexión. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    doSearch()
  }

  const currentStepIndex = order ? STATUS_STEPS.indexOf(order.status) : -1
  const isCancelled = order?.status === 'CANCELADO'

  const inputClass = 'w-full border border-[#e8e0f4] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#b89fd4] transition-colors bg-[#faf8fd] placeholder:text-[#c4b0e0]'

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#4a3570] mb-1">Consultar mi pedido</h1>
        <p className="text-sm text-[#7c6aad]">
          Ingresa el número de pedido y el correo con el que compraste.
        </p>
      </div>

      {/* Formulario */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#ede8f8] p-6 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs font-medium text-[#7c6aad] mb-1.5 block">Número de pedido</label>
            <input
              type="text"
              required
              placeholder="VAN-00001"
              value={form.orderNumber}
              onChange={(e) => setForm((f) => ({ ...f, orderNumber: e.target.value.toUpperCase() }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#7c6aad] mb-1.5 block">Correo electrónico</label>
            <input
              type="email"
              required
              placeholder="tu@correo.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-4">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#4a3570] text-white py-3 rounded-xl font-semibold text-sm hover:bg-[#5a4080] transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              Buscando...
            </>
          ) : 'Consultar pedido'}
        </button>
      </form>

      {/* Resultado */}
      {order && (
        <div className="bg-white rounded-2xl border border-[#ede8f8] overflow-hidden">

          {/* Encabezado */}
          <div className="bg-[#f4f1fb] px-6 py-5 flex justify-between items-center">
            <div>
              <p className="text-xs text-[#b89fd4] mb-0.5">Pedido</p>
              <p className="font-mono font-bold text-[#4a3570] text-xl">{order.orderNumber}</p>
              <p className="text-xs text-[#7c6aad] mt-0.5">{order.createdAt}</p>
            </div>
            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
              isCancelled
                ? 'bg-red-100 text-red-700'
                : 'bg-[#4a3570] text-white'
            }`}>
              {STATUS_LABELS[order.status]}
            </span>
          </div>

          <div className="p-6 space-y-6">

            {/* Línea de tiempo */}
            {!isCancelled && (
              <div className="pt-2 pb-4">
                <div className="relative flex justify-between">
                  {/* Track fondo */}
                  <div className="absolute top-4 left-4 right-4 h-0.5 bg-[#e8e0f4]" />
                  {/* Track progreso */}
                  <div
                    className="absolute top-4 left-4 h-0.5 bg-[#4a3570] transition-all duration-700"
                    style={{
                      right: `calc(${100 - (currentStepIndex / (STATUS_STEPS.length - 1)) * 100}% + 1rem)`,
                    }}
                  />
                  {STATUS_STEPS.map((step, i) => {
                    const done   = i <= currentStepIndex
                    const active = i === currentStepIndex
                    return (
                      <div key={step} className="relative z-10 flex flex-col items-center gap-2 flex-1">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                          done
                            ? 'bg-[#4a3570] border-[#4a3570] shadow-sm'
                            : 'bg-white border-[#ddd5f0]'
                        } ${active ? 'ring-2 ring-[#b89fd4] ring-offset-2' : ''}`}>
                          {done ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                              <path d="M20 6L9 17l-5-5"/>
                            </svg>
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ddd5f0]" />
                          )}
                        </div>
                        <p className={`text-center leading-tight text-[10px] font-medium ${
                          done ? 'text-[#4a3570]' : 'text-[#c4b0e0]'
                        }`}>
                          {STATUS_LABELS[step]}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {isCancelled && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
                Este pedido fue cancelado. Si tienes dudas contáctanos.
              </div>
            )}

            {/* Guía de envío */}
            {order.tracking?.trackingNumber && (
              <div className="bg-[#faf8fd] border border-[#ede8f8] rounded-xl p-4 flex gap-3">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b89fd4" strokeWidth="2" className="shrink-0 mt-0.5">
                  <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
                <div>
                  <p className="text-xs text-[#b89fd4] mb-0.5">{order.tracking.company}</p>
                  <p className="font-mono font-bold text-[#4a3570] text-sm">{order.tracking.trackingNumber}</p>
                  <p className="text-xs text-[#7c6aad] mt-1">Usa este número en el sitio de la transportadora.</p>
                </div>
              </div>
            )}

            {/* Productos */}
            <div>
              <p className="text-xs font-semibold text-[#b89fd4] uppercase tracking-wider mb-3">Productos</p>
              <div className="space-y-3">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between items-start gap-3 py-3 border-b border-[#f0ecf8] last:border-0 last:pb-0">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[#4a3570] text-sm">{item.productName}</p>
                      <p className="text-xs text-[#b89fd4] mt-0.5">
                        {item.variantSize} · {item.variantColor} · ×{item.quantity}
                      </p>
                      <p className="text-xs text-[#b89fd4]">
                        {item.embroideryType.replace(/_/g, ' ').toLowerCase()}
                        {item.embroideryText && ` · "${item.embroideryText}"`}
                        {` · hilo ${item.embroideryColor}`}
                      </p>
                    </div>
                    <span className="font-semibold text-[#4a3570] text-sm whitespace-nowrap">
                      {formatCOP(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center pt-2 border-t border-[#f0ecf8]">
              <span className="font-semibold text-[#4a3570]">Total pagado</span>
              <span className="font-bold text-[#4a3570] text-lg">{formatCOP(order.total)}</span>
            </div>

            {/* Volver al home */}
            <Link
              href="/"
              className="flex items-center justify-center gap-2 w-full bg-[#4a3570] text-white py-3 rounded-xl text-sm font-semibold hover:bg-[#5a4080] transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              Volver a la tienda
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export default function SeguimientoPage() {
  return (
    <Suspense fallback={null}>
      <SeguimientoContent />
    </Suspense>
  )
}
