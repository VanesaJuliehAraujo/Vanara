'use client'

import { useState }   from 'react'
import { useRouter }  from 'next/navigation'
import { OrderStatus } from '@prisma/client'

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PAGADO:        'EN_PRODUCCION',
  EN_PRODUCCION: 'ENVIADO',
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDIENTE:     'Pendiente',
  PAGADO:        'Pagado',
  EN_PRODUCCION: 'En producción',
  ENVIADO:       'Enviado',
  ENTREGADO:     'Entregado',
  CANCELADO:     'Cancelado',
}

type Props = {
  pedido: {
    id:              string
    status:          OrderStatus
    orderNumber:     string
    trackingCompany: string | null
    trackingNumber:  string | null
  }
}

export function OrderActions({ pedido }: Props) {
  const router  = useRouter()
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  // Formulario de guía
  const [company,  setCompany]  = useState(pedido.trackingCompany ?? '')
  const [tracking, setTracking] = useState(pedido.trackingNumber  ?? '')

  const nextStatus = NEXT_STATUS[pedido.status]

  async function advanceStatus() {
    if (!nextStatus) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/pedidos/${pedido.id}/estado`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ status: nextStatus }),
      })
      if (!res.ok) throw new Error('Error al actualizar el estado')
      router.refresh()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  async function registerTracking(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/pedidos/${pedido.id}/guia`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ company, trackingNumber: tracking }),
      })
      if (!res.ok) throw new Error('Error al registrar la guía')
      router.refresh()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  async function cancelOrder() {
    if (!confirm(`¿Cancelar el pedido ${pedido.orderNumber}? Esto devolverá el stock.`)) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/pedidos/${pedido.id}/estado`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ status: 'CANCELADO' }),
      })
      if (!res.ok) throw new Error('Error al cancelar el pedido')
      router.refresh()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const isFinal = pedido.status === 'ENTREGADO' || pedido.status === 'CANCELADO'

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
      <h3 className="font-semibold text-[#4a3570]">
        Estado actual:&nbsp;
        <span className="text-[#b89fd4]">{STATUS_LABELS[pedido.status]}</span>
      </h3>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
      )}

      {!isFinal && (
        <div className="flex flex-wrap gap-3">
          {/* Avanzar al siguiente estado (excepto a ENVIADO — eso requiere guía) */}
          {nextStatus && nextStatus !== 'ENVIADO' && (
            <button
              onClick={advanceStatus}
              disabled={loading}
              className="bg-[#4a3570] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#5a4080] transition-colors disabled:opacity-50"
            >
              {loading ? 'Guardando...' : `Pasar a "${STATUS_LABELS[nextStatus]}"`}
            </button>
          )}

          {/* Cancelar */}
          {pedido.status !== 'PENDIENTE' && (
            <button
              onClick={cancelOrder}
              disabled={loading}
              className="border border-red-300 text-red-600 px-4 py-2 rounded-lg text-sm hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              Cancelar pedido
            </button>
          )}
        </div>
      )}

      {/* Formulario de guía — solo se muestra cuando está EN_PRODUCCION */}
      {pedido.status === 'EN_PRODUCCION' && (
        <form onSubmit={registerTracking} className="border-t border-[#f0ecf8] pt-4 space-y-3">
          <p className="text-sm font-medium text-[#4a3570]">Registrar guía de envío</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[#7c6aad] mb-1 block">Transportadora</label>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Ej: Servientrega"
                required
                className="w-full border border-[#ddd5f0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#b89fd4]"
              />
            </div>
            <div>
              <label className="text-xs text-[#7c6aad] mb-1 block">Número de guía</label>
              <input
                value={tracking}
                onChange={(e) => setTracking(e.target.value)}
                placeholder="Ej: 123456789"
                required
                className="w-full border border-[#ddd5f0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#b89fd4]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-[#4a3570] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#5a4080] transition-colors disabled:opacity-50"
          >
            {loading ? 'Enviando...' : 'Registrar guía y notificar cliente'}
          </button>
        </form>
      )}

      {/* Guía ya registrada */}
      {pedido.status === 'ENVIADO' && pedido.trackingNumber && (
        <div className="border-t border-[#f0ecf8] pt-4 text-sm">
          <p className="text-[#7c6aad]">Transportadora: <strong className="text-[#4a3570]">{pedido.trackingCompany}</strong></p>
          <p className="text-[#7c6aad]">Guía: <strong className="text-[#4a3570] font-mono">{pedido.trackingNumber}</strong></p>
        </div>
      )}
    </div>
  )
}
