import { notFound }   from 'next/navigation'
import { prisma }     from '@/infrastructure/database/prisma-client'
import { OrderStatus } from '@prisma/client'
import { OrderActions } from './OrderActions'

function formatCOP(amount: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(amount)
}

export default async function PedidoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const pedido = await prisma.order.findUnique({
    where:   { id },
    include: { items: { include: { product: true, variant: true, design: true } } },
  })

  if (!pedido) notFound()

  return (
    <div className="p-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <a href="/admin/pedidos" className="text-[#7c6aad] hover:text-[#4a3570] text-sm">← Pedidos</a>
        <h2 className="text-2xl font-bold text-[#4a3570]">{pedido.orderNumber}</h2>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Datos del cliente */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-[#4a3570] mb-4">Cliente</h3>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <dt className="text-[#7c6aad]">Nombre</dt>      <dd className="text-[#4a3570]">{pedido.customerName}</dd>
            <dt className="text-[#7c6aad]">Correo</dt>      <dd className="text-[#4a3570]">{pedido.customerEmail}</dd>
            <dt className="text-[#7c6aad]">Teléfono</dt>    <dd className="text-[#4a3570]">{pedido.customerPhone}</dd>
            <dt className="text-[#7c6aad]">Cédula</dt>      <dd className="text-[#4a3570]">{pedido.customerIdNumber}</dd>
            <dt className="text-[#7c6aad]">Dirección</dt>   <dd className="text-[#4a3570]">{pedido.address}</dd>
            <dt className="text-[#7c6aad]">Ciudad</dt>      <dd className="text-[#4a3570]">{pedido.city}, {pedido.department}</dd>
          </dl>
        </div>

        {/* Productos */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-[#4a3570] mb-4">Productos</h3>
          <div className="space-y-3">
            {pedido.items.map((item) => (
              <div key={item.id} className="flex justify-between items-start py-2 border-b border-[#f0ecf8] last:border-0">
                <div>
                  <p className="font-medium text-[#4a3570] text-sm">{item.product.name}</p>
                  <p className="text-xs text-[#7c6aad]">
                    {item.variant.size} · {item.variant.color} · x{item.quantity}
                  </p>
                  {/* Texto del bordado destacado (HU-23) */}
                  <p className="text-xs mt-1 bg-amber-50 text-amber-800 inline-block px-2 py-0.5 rounded font-medium">
                    Bordado: {item.embroideryType}
                    {item.embroideryText && ` · "${item.embroideryText}"`}
                    {item.embroideryColor && ` · Hilo: ${item.embroideryColor}`}
                  </p>
                </div>
                <span className="text-sm font-medium text-[#4a3570] ml-4 shrink-0">
                  {formatCOP(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Totales */}
          <div className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between text-[#7c6aad]">
              <span>Subtotal</span><span>{formatCOP(pedido.subtotal)}</span>
            </div>
            {pedido.discountAmount > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Descuento</span><span>-{formatCOP(pedido.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#7c6aad]">
              <span>Envío</span>
              <span>{pedido.shippingCost === 0 ? 'Gratis' : formatCOP(pedido.shippingCost)}</span>
            </div>
            <div className="flex justify-between font-bold text-[#4a3570] pt-2 border-t border-[#f0ecf8]">
              <span>Total</span><span>{formatCOP(pedido.total)}</span>
            </div>
          </div>
        </div>

        {/* Acciones del admin — componente cliente para los formularios */}
        <OrderActions pedido={{
          id:              pedido.id,
          status:          pedido.status,
          orderNumber:     pedido.orderNumber,
          trackingCompany: pedido.trackingCompany,
          trackingNumber:  pedido.trackingNumber,
        }} />
      </div>
    </div>
  )
}
