'use client'

import { useState, useEffect, FormEvent } from 'react'
import { useRouter }   from 'next/navigation'
import { useCartStore } from '@/lib/store/cart.store'

function formatCOP(n: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)
}

type ShippingRate = { department: string; city: string; cost: number; deliveryDays: number }

export default function CheckoutPage() {
  const router  = useRouter()
  const items      = useCartStore((s) => s.items)
  const subtotal   = useCartStore((s) => s.subtotal())
  const clearCart  = useCartStore((s) => s.clearCart)
  const updateQty  = useCartStore((s) => s.updateQty)
  const removeItem = useCartStore((s) => s.removeItem)

  const [rates,          setRates]          = useState<ShippingRate[]>([])
  const [departments,    setDepartments]    = useState<string[]>([])
  const [cities,         setCities]         = useState<string[]>([])
  const [shipping,       setShipping]       = useState<ShippingRate | null>(null)
  const [loading,        setLoading]        = useState(false)
  const [error,          setError]          = useState('')
  const [freeThreshold,  setFreeThreshold]  = useState(Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD ?? 280000))
  const [paymentMethod,  setPaymentMethod]  = useState<'WOMPI' | 'NU'>('WOMPI')
  const [llaveCopied,    setLlaveCopied]    = useState(false)

  // Formulario
  const [form, setForm] = useState({
    customerName: '', customerEmail: '', customerPhone: '',
    customerIdNumber: '', department: '', city: '', address: '',
  })

  const FREE_THRESHOLD = freeThreshold

  // Cargar tarifas de envío y config al montar
  useEffect(() => {
    fetch('/api/envios')
      .then((r) => r.json())
      .then((d) => {
        const ratesData: ShippingRate[] = d.data ?? []
        setRates(ratesData)
        setDepartments([...new Set(ratesData.map((r) => r.department))].sort())
      })

    fetch('/api/config')
      .then((r) => r.json())
      .then((d) => {
        if (d.data?.free_shipping_threshold) {
          setFreeThreshold(Number(d.data.free_shipping_threshold))
        }
      })
  }, [])

  // Actualizar ciudades al cambiar departamento
  useEffect(() => {
    if (!form.department) { setCities([]); return }
    const c = rates
      .filter((r) => r.department === form.department)
      .map((r) => r.city)
      .sort()
    setCities(c)
    setForm((f) => ({ ...f, city: '' }))
    setShipping(null)
  }, [form.department, rates])

  // Calcular envío al elegir ciudad
  useEffect(() => {
    if (!form.city) { setShipping(null); return }
    const rate = rates.find((r) => r.department === form.department && r.city === form.city)
    setShipping(rate ?? null)
  }, [form.city, form.department, rates])

  const shippingCost   = shipping ? (subtotal >= FREE_THRESHOLD ? 0 : shipping.cost) : null
  const totalEstimado  = shippingCost !== null ? subtotal + shippingCost : null
  const faltaEnvioGratis = subtotal < FREE_THRESHOLD ? FREE_THRESHOLD - subtotal : 0

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!shipping) return
    setLoading(true)
    setError('')

    try {
      // 1. Crear el pedido
      const orderRes = await fetch('/api/pedidos', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({
            productId:       i.productId,
            variantId:       i.variantId,
            quantity:        i.quantity,
            embroideryType:  i.embroideryType,
            embroideryText:  i.embroideryText,
            embroideryColor: i.embroideryColor,
            designId:        i.designId,
          })),
        }),
      })

      const orderData = await orderRes.json()
      if (!orderRes.ok) throw new Error(orderData.error ?? 'Error al crear el pedido')

      const orderId = orderData.data.orderId

      clearCart()

      // 2a. Pago con Nu QR → ir a resultado para que el cliente vea la confirmación
      if (paymentMethod === 'NU') {
        router.push(`/pedidos/resultado?orderId=${orderId}&nu=1`)
        return
      }

      // 2b. Pago con Wompi (simulador en dev, Wompi en producción)
      const payEndpoint = process.env.NODE_ENV === 'production'
        ? '/api/pagos/checkout'
        : '/api/pagos/simular'
      const checkoutRes = await fetch(payEndpoint, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ orderId }),
      })

      const checkoutData = await checkoutRes.json()
      if (!checkoutRes.ok) throw new Error(checkoutData.error ?? 'Error al iniciar el pago')

      // 3. Redirigir a Wompi
      window.location.href = checkoutData.data.checkoutUrl

    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
      setLoading(false)
    }
  }

  const inputClass = 'w-full border border-[#e8e0f4] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#b89fd4] transition-colors bg-[#faf8fd] placeholder:text-[#c4b0e0]'
  const labelClass = 'text-xs font-medium text-[#7c6aad] mb-1.5 block'

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-[#f0ecf8] rounded-full flex items-center justify-center mx-auto mb-5">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#b89fd4" strokeWidth="1.5">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </div>
        <p className="text-[#4a3570] font-semibold mb-1">Tu carrito está vacío</p>
        <p className="text-sm text-[#7c6aad] mb-6">Agrega productos para continuar con tu compra.</p>
        <a href="/" className="inline-block bg-[#4a3570] text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-[#5a4080] transition-colors">
          Ver productos
        </a>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="mb-8">
        <p className="text-xs text-[#b89fd4] mb-1">
          <a href="/" className="hover:text-[#7c6aad]">Inicio</a> / Checkout
        </p>
        <h1 className="text-2xl font-bold text-[#4a3570]">Finalizar compra</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Formulario ── */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-5">

          {/* Paso 1: datos del cliente */}
          <div className="bg-white rounded-2xl border border-[#ede8f8] p-6">
            <div className="flex items-center gap-3 mb-5">
              <span className="w-7 h-7 rounded-full bg-[#4a3570] text-white text-xs font-bold flex items-center justify-center shrink-0">1</span>
              <h2 className="font-semibold text-[#4a3570]">Tus datos</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'customerName',     label: 'Nombre completo',  type: 'text',  placeholder: 'María García' },
                { id: 'customerIdNumber', label: 'Cédula',           type: 'text',  placeholder: '1234567890' },
                { id: 'customerEmail',    label: 'Correo electrónico', type: 'email', placeholder: 'tu@correo.com' },
                { id: 'customerPhone',    label: 'Celular',          type: 'tel',   placeholder: '3000000000' },
              ].map((field) => (
                <div key={field.id}>
                  <label className={labelClass}>{field.label}</label>
                  <input
                    type={field.type}
                    required
                    placeholder={field.placeholder}
                    value={(form as Record<string, string>)[field.id]}
                    onChange={(e) => {
                      const val = field.id === 'customerPhone'
                        ? e.target.value.replace(/\D/g, '').slice(0, 10)
                        : e.target.value
                      setForm((f) => ({ ...f, [field.id]: val }))
                    }}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Paso 2: dirección */}
          <div className="bg-white rounded-2xl border border-[#ede8f8] p-6">
            <div className="flex items-center gap-3 mb-5">
              <span className="w-7 h-7 rounded-full bg-[#4a3570] text-white text-xs font-bold flex items-center justify-center shrink-0">2</span>
              <h2 className="font-semibold text-[#4a3570]">Dirección de envío</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Departamento</label>
                <select
                  required
                  value={form.department}
                  onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                  className={inputClass}
                >
                  <option value="">Selecciona...</option>
                  {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Ciudad</label>
                <select
                  required
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  disabled={!form.department}
                  className={`${inputClass} disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  <option value="">Selecciona...</option>
                  {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Dirección completa</label>
                <input
                  type="text"
                  required
                  placeholder="Calle 123 # 45-67, Apto 8"
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Info de envío calculada */}
            {shipping && (
              <div className={`mt-4 rounded-xl p-4 flex items-start gap-3 text-sm ${
                shippingCost === 0 ? 'bg-emerald-50 border border-emerald-200' : 'bg-[#faf8fd] border border-[#ede8f8]'
              }`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  className={`shrink-0 mt-0.5 ${shippingCost === 0 ? 'text-emerald-600' : 'text-[#b89fd4]'}`}>
                  <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
                <div>
                  <p className={`font-semibold ${shippingCost === 0 ? 'text-emerald-800' : 'text-[#4a3570]'}`}>
                    Envío a {form.city}:{' '}
                    {shippingCost === 0 ? '¡Gratis!' : formatCOP(shipping.cost)}
                  </p>
                  <p className={`text-xs mt-0.5 ${shippingCost === 0 ? 'text-emerald-700' : 'text-[#7c6aad]'}`}>
                    Hasta 15 días de producción + {shipping.deliveryDays} días de envío
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Paso 3: Método de pago */}
          <div className="bg-white rounded-2xl border border-[#ede8f8] p-6">
            <div className="flex items-center gap-3 mb-5">
              <span className="w-7 h-7 rounded-full bg-[#4a3570] text-white text-xs font-bold flex items-center justify-center shrink-0">3</span>
              <h2 className="font-semibold text-[#4a3570]">Método de pago</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {/* Opción Wompi */}
              <button
                type="button"
                onClick={() => setPaymentMethod('WOMPI')}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                  paymentMethod === 'WOMPI'
                    ? 'border-[#4a3570] bg-[#f4f1fb]'
                    : 'border-[#e8e0f4] bg-white hover:border-[#b89fd4]'
                }`}
              >
                <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  paymentMethod === 'WOMPI' ? 'border-[#4a3570]' : 'border-[#c4b0e0]'
                }`}>
                  {paymentMethod === 'WOMPI' && <span className="w-2 h-2 rounded-full bg-[#4a3570]" />}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#4a3570]">Wompi</p>
                  <p className="text-xs text-[#7c6aad] mt-0.5">Tarjeta · PSE · Nequi</p>
                </div>
              </button>

              {/* Opción Nu QR */}
              <button
                type="button"
                onClick={() => setPaymentMethod('NU')}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                  paymentMethod === 'NU'
                    ? 'border-[#820ad1] bg-[#f8f0ff]'
                    : 'border-[#e8e0f4] bg-white hover:border-[#c084fc]'
                }`}
              >
                <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  paymentMethod === 'NU' ? 'border-[#820ad1]' : 'border-[#c4b0e0]'
                }`}>
                  {paymentMethod === 'NU' && <span className="w-2 h-2 rounded-full bg-[#820ad1]" />}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#820ad1]">Nu (Bre-B / QR)</p>
                  <p className="text-xs text-[#7c6aad] mt-0.5">Sin costo · Cualquier banco</p>
                </div>
              </button>
            </div>

            {/* Panel Nu QR */}
            {paymentMethod === 'NU' && (
              <div className="bg-[#f8f0ff] border border-[#e9d5ff] rounded-xl p-5">
                <p className="text-sm font-semibold text-[#820ad1] mb-4 text-center">
                  Escanea el QR o transfiere a la llave desde cualquier banco
                </p>

                {/* QR embebido */}
                <div className="mb-4">
                  <div className="relative w-full rounded-xl overflow-hidden border-2 border-[#e9d5ff] bg-white" style={{ height: '420px' }}>
                    <iframe
                      src="/qr-nu.pdf#toolbar=0&navpanes=0&scrollbar=0&zoom=130&view=FitH"
                      className="absolute inset-0 w-full h-full"
                      title="QR Nu Bre-B"
                    />
                  </div>
                  <a
                    href="/qr-nu.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center justify-center gap-1.5 w-full py-2 rounded-lg border border-[#e9d5ff] text-xs text-[#820ad1] font-medium hover:bg-[#f3e8ff] transition-colors"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M15 3h6v6M10 14L21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                    </svg>
                    Abrir QR en pantalla completa
                  </a>
                </div>

                {/* Llave copiable */}
                <div className="flex items-center gap-2 bg-white border border-[#e9d5ff] rounded-xl px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#7c6aad] mb-0.5">Llave Nu (Bre-B)</p>
                    <p className="font-mono font-bold text-[#820ad1] text-base">@VAA043</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText('@VAA043')
                      setLlaveCopied(true)
                      setTimeout(() => setLlaveCopied(false), 2000)
                    }}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-[#820ad1] text-white text-xs font-medium hover:bg-[#6b08ad] transition-colors"
                  >
                    {llaveCopied ? '¡Copiada!' : 'Copiar'}
                  </button>
                </div>

                <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-800">
                  Realiza la transferencia por el valor exacto del pedido y haz clic en el botón para registrarlo. Te redirigiremos a WhatsApp para que compartas tu comprobante de pago y te notificaremos cuando lo confirmemos.
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !shipping}
            className={`w-full text-white py-4 rounded-2xl font-semibold active:scale-[0.99] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm hover:shadow-md text-sm ${
              paymentMethod === 'NU'
                ? 'bg-[#820ad1] hover:bg-[#6b08ad]'
                : 'bg-[#4a3570] hover:bg-[#5a4080]'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Procesando...
              </span>
            ) : paymentMethod === 'NU'
              ? 'Ya pagué por Nu — Registrar pedido →'
              : process.env.NODE_ENV === 'production'
                ? 'Ir a pagar con Wompi →'
                : 'Simular pago (dev) →'
            }
          </button>

          <div className="flex items-center justify-center gap-4 text-xs text-[#b89fd4]">
            <span className="flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Pago seguro
            </span>
            <span>·</span>
            <span>Tarjeta · PSE · Nequi · Nu (Bre-B)</span>
            <span>·</span>
            <span>Datos encriptados</span>
          </div>
        </form>

        {/* ── Resumen ── */}
        <div>
          <div className="bg-white rounded-2xl border border-[#ede8f8] p-6 sticky top-20">
            <h2 className="font-semibold text-[#4a3570] mb-4">
              Tu pedido <span className="text-[#b89fd4] font-normal text-sm">({items.length} {items.length === 1 ? 'ítem' : 'ítems'})</span>
            </h2>

            <div className="space-y-4 mb-5">
              {items.map((item) => (
                <div key={item.cartItemId} className="text-sm">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-[#4a3570] font-medium leading-tight">{item.productName}</p>
                      <p className="text-xs text-[#b89fd4] mt-0.5">
                        {item.embroideryType.replace(/_/g, ' ').toLowerCase()}
                        {item.embroideryText && ` · "${item.embroideryText}"`}
                      </p>
                      <p className="text-xs text-[#b89fd4]">
                        {item.embroideryColor && `Hilo: ${item.embroideryColor}`}
                        {item.sabanaColor && ` · Sábana: ${item.sabanaColor}`}
                      </p>
                    </div>
                    <span className="text-[#4a3570] font-bold whitespace-nowrap">
                      {formatCOP(item.price * item.quantity)}
                    </span>
                  </div>
                  {/* Controles cantidad */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 bg-[#f4f1fb] rounded-lg p-0.5">
                      <button type="button" onClick={() => updateQty(item.cartItemId, item.quantity - 1)}
                        className="w-7 h-7 rounded-md text-[#7c6aad] hover:bg-white hover:text-[#4a3570] transition-all flex items-center justify-center font-bold">
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-semibold text-[#4a3570]">{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item.cartItemId, item.quantity + 1)}
                        className="w-7 h-7 rounded-md text-[#7c6aad] hover:bg-white hover:text-[#4a3570] transition-all flex items-center justify-center font-bold">
                        +
                      </button>
                    </div>
                    <button type="button" onClick={() => removeItem(item.cartItemId)}
                      className="text-xs text-[#c4b0e0] hover:text-red-400 transition-colors">
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Totales */}
            <div className="border-t border-[#f0ecf8] pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#7c6aad]">
                <span>Subtotal</span>
                <span>{formatCOP(subtotal)}</span>
              </div>

              {faltaEnvioGratis > 0 && (
                <div className="bg-[#f0ecf8] rounded-lg px-3 py-2 text-xs text-[#7c6aad]">
                  Te faltan <strong className="text-[#4a3570]">{formatCOP(faltaEnvioGratis)}</strong> para envío gratis
                </div>
              )}

              {shippingCost === 0 && shipping && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2.5 flex items-center gap-2 text-xs text-emerald-800 font-medium">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M20 6L9 17l-5-5"/>
                  </svg>
                  ¡Tu pedido califica para envío gratis!
                </div>
              )}

              {shippingCost !== null && (
                <div className="flex justify-between text-[#7c6aad]">
                  <span>Envío</span>
                  <span className={shippingCost === 0 ? 'text-emerald-600 font-semibold' : ''}>
                    {shippingCost === 0 ? '¡Gratis!' : formatCOP(shippingCost)}
                  </span>
                </div>
              )}

              {totalEstimado !== null && (
                <div className="flex justify-between font-bold text-[#4a3570] pt-2 border-t border-[#f0ecf8] text-base">
                  <span>Total</span>
                  <span>{formatCOP(totalEstimado)}</span>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
