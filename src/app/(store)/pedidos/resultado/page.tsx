'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams }     from 'next/navigation'
import Link                    from 'next/link'

type OrderStatus = 'PENDIENTE' | 'PAGADO' | 'EN_PRODUCCION' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO'

type OrderData = {
  orderNumber:   string
  status:        OrderStatus
  customerName:  string
  customerEmail: string
  total:         number
}

function formatCOP(n: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)
}

function ResultadoContent() {
  const searchParams = useSearchParams()
  const orderId      = searchParams.get('orderId')

  const [order,   setOrder]   = useState<OrderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  const isNuPayment = searchParams.get('nu') === '1'

  // Wompi sends: id, status, reference in query params
  // We use orderId that we set as the redirect URL param when creating the checkout
  useEffect(() => {
    if (!orderId) {
      setError('No se encontró la referencia del pedido.')
      setLoading(false)
      return
    }

    fetch(`/api/pedidos/${orderId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.data) setOrder(d.data)
        else setError('No se pudo obtener el estado del pedido.')
      })
      .catch(() => setError('Error de conexión.'))
      .finally(() => setLoading(false))
  }, [orderId])

  if (loading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="w-12 h-12 border-2 border-[#b89fd4] border-t-[#4a3570] rounded-full animate-spin mx-auto mb-4" />
        <p className="text-[#7c6aad] text-sm">Verificando tu pago...</p>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/>
          </svg>
        </div>
        <p className="text-[#4a3570] font-semibold mb-1">No pudimos cargar tu pedido</p>
        <p className="text-sm text-[#7c6aad] mb-6">{error || 'Intenta consultarlo desde la sección de seguimiento.'}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/pedidos/seguimiento" className="bg-[#4a3570] text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#5a4080] transition-colors">
            Consultar pedido
          </Link>
          <Link href="/" className="border border-[#ddd5f0] text-[#7c6aad] px-5 py-2.5 rounded-xl text-sm font-medium hover:border-[#4a3570] transition-colors">
            Volver a la tienda
          </Link>
        </div>
      </div>
    )
  }

  const isPaid = ['PAGADO', 'EN_PRODUCCION', 'ENVIADO', 'ENTREGADO'].includes(order.status)

  return (
    <div className="max-w-lg mx-auto px-4 py-12">

      {/* Card principal */}
      <div className="bg-white rounded-2xl border border-[#ede8f8] overflow-hidden">

        {/* Banner superior */}
        <div className={`px-8 py-8 text-center ${isPaid ? 'bg-gradient-to-b from-emerald-50 to-white' : 'bg-gradient-to-b from-amber-50 to-white'}`}>
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isPaid ? 'bg-emerald-100' : 'bg-amber-100'}`}>
            {isPaid ? (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
              </svg>
            )}
          </div>

          <h1 className={`text-2xl font-bold mb-2 ${isPaid ? 'text-emerald-800' : 'text-amber-800'}`}>
            {isPaid ? '¡Pago confirmado!' : 'Pago pendiente'}
          </h1>
          <p className="text-sm text-[#7c6aad]">
            {isPaid
              ? <>Gracias, <strong>{order.customerName}</strong>. Ya estamos bordando tu pedido.</>
              : isNuPayment
                ? <>Gracias, <strong>{order.customerName}</strong>. Verificaremos tu transferencia Nu y te notificaremos por correo cuando se confirme.</>
                : 'Tu pago está siendo procesado. Te notificaremos por correo al confirmarse.'}
          </p>
        </div>

        {/* Detalle del pedido */}
        <div className="px-8 pb-8 space-y-5">

          {/* Número de pedido destacado */}
          <div className="bg-[#f4f1fb] rounded-xl p-4 text-center">
            <p className="text-xs text-[#b89fd4] uppercase tracking-wider mb-1">Número de pedido</p>
            <p className="font-mono text-2xl font-bold text-[#4a3570]">{order.orderNumber}</p>
          </div>

          {/* Info */}
          <div className="space-y-2.5 text-sm">
            {[
              { label: 'Total pagado', value: formatCOP(order.total) },
              { label: 'Correo de confirmación', value: order.customerEmail },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center py-2 border-b border-[#f0ecf8] last:border-0">
                <span className="text-[#7c6aad]">{label}</span>
                <span className="font-medium text-[#4a3570]">{value}</span>
              </div>
            ))}
          </div>

          {/* Aviso */}
          <div className="bg-[#faf8fd] border border-[#ede8f8] rounded-xl p-3 text-xs text-[#7c6aad] text-center">
            Guarda tu número de pedido para hacer seguimiento en cualquier momento.
          </div>

          {/* Botón WhatsApp comprobante (solo pago Nu) */}
          {isNuPayment && (
            <div className="space-y-2">
              <a
                href={`https://wa.me/573024469077?text=${encodeURIComponent(`Hola! Comparto el comprobante de pago de mi pedido *${order.orderNumber}* realizado por Nu (Llave @VAA043). Por favor confirmar recepción. 🧾`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-[#25d366] text-white py-3.5 rounded-xl text-sm font-semibold hover:bg-[#1ebe5d] transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
                </svg>
                Enviar comprobante por WhatsApp
              </a>
              <Link
                href={`/pedidos/seguimiento?orderNumber=${order.orderNumber}&email=${order.customerEmail}`}
                className="flex items-center justify-center gap-1.5 w-full border-2 border-[#e8e0f4] text-[#7c6aad] py-3 rounded-xl text-sm font-semibold hover:border-[#b89fd4] transition-colors"
              >
                Ya compartí el comprobante — Ver mi pedido
              </Link>
            </div>
          )}

          {/* Botones */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <Link
              href={`/pedidos/seguimiento?orderNumber=${order.orderNumber}&email=${order.customerEmail}`}
              className="flex-1 bg-[#4a3570] text-white py-3 rounded-xl text-sm font-semibold text-center hover:bg-[#5a4080] transition-colors"
            >
              Ver estado del pedido
            </Link>
            <Link
              href="/"
              className="flex-1 border-2 border-[#e8e0f4] text-[#7c6aad] py-3 rounded-xl text-sm font-semibold text-center hover:border-[#b89fd4] transition-colors"
            >
              Seguir comprando
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ResultadoPage() {
  return (
    <Suspense fallback={null}>
      <ResultadoContent />
    </Suspense>
  )
}
